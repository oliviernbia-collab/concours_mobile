/**
 * Profil : photo de profil (galerie ou appareil photo), informations du compte, raccourcis (notifications, certificats, réclamations, avis),
 * changement de mot de passe, déconnexion et contact d'assistance.
 */
import { useState } from 'react';
import { Alert as RNAlert, Linking, Platform, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Alert, Button, Card, Icon, Input, P, Screen, TintIcon } from '../../components/ui';
import { isCandidate, useAuth } from '../../lib/auth';
import { api, saveToken } from '../../lib/api';
import { colors, fonts } from '../../lib/theme';
import { CONTACT } from '../../lib/contact';
import { pickAvatar, UserAvatar } from '../../components/Avatar';

const ROLE = { candidat: 'Élève candidat', etablissement: "Responsable d'établissement" };

// Ligne de menu cliquable avec icône.
function Link({ icon, tint, title, onPress }) {
  return (
    <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }} accessibilityRole="button">
      <TintIcon name={icon} tint={tint} size={36} />
      <Text style={{ flex: 1, fontFamily: fonts.semibold, color: colors.text, fontSize: 14.5 }}>{title}</Text>
      <Icon name="chevron-right" color={colors.muted2} size={13} />
    </Pressable>
  );
}

export default function Profile() {
  const { user, logout, refresh } = useAuth();
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoMsg, setPhotoMsg] = useState(null);
  const [f, setF] = useState({ current: '', next: '', confirm: '' });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const cand = isCandidate(user);

  // Changement de mot de passe ; le nouveau jeton remplace l'ancien.
  const change = async () => {
    if (f.next !== f.confirm) return setMsg(['danger', 'Les mots de passe ne correspondent pas.']);
    setBusy(true); setMsg(null);
    try {
      const r = await api('/auth/change-password', { method: 'POST', body: { current_password: f.current, new_password: f.next } });
      await saveToken(r.token);
      setF({ current: '', next: '', confirm: '' });
      setMsg(['success', 'Mot de passe modifié. Vos autres sessions ont été déconnectées.']);
    } catch (e) { setMsg(['danger', e.message]); } finally { setBusy(false); }
  };

  // Photo de profil : choix de la source, envoi à l'API, puis rechargement du profil
  const upload = async (source) => {
    setPhotoBusy(true); setPhotoMsg(null);
    try {
      const image = await pickAvatar(source);
      if (!image) return; // annulé
      await api('/auth/avatar', { method: 'PUT', body: { image } });
      await refresh();
      setPhotoMsg(['success', 'Photo de profil mise à jour.']);
    } catch (e) { setPhotoMsg(['danger', e.message]); } finally { setPhotoBusy(false); }
  };
  const removePhoto = async () => {
    setPhotoBusy(true);
    try { await api('/auth/avatar', { method: 'DELETE' }); await refresh(); } catch (e) { setPhotoMsg(['danger', e.message]); } finally { setPhotoBusy(false); }
  };
  // Sur le web, les boîtes de dialogue à plusieurs boutons n'existent pas : on ouvre directement la galerie
  const choosePhoto = () => (Platform.OS === 'web' ? upload('library') : RNAlert.alert('Photo de profil', 'Choisissez une source', [
    { text: 'Galerie', onPress: () => upload('library') },
    { text: 'Appareil photo', onPress: () => upload('camera') },
    ...(user.avatar_url ? [{ text: 'Retirer la photo', style: 'destructive', onPress: removePhoto }] : []),
    { text: 'Annuler', style: 'cancel' },
  ]));

  return (
    <Screen>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          {/* Photo : un toucher pour l'ajouter ou la changer (badge appareil photo) */}
          <Pressable onPress={choosePhoto} disabled={photoBusy} accessibilityRole="button" accessibilityLabel={user.avatar_url ? 'Changer la photo de profil' : 'Ajouter une photo de profil'}>
            <UserAvatar user={user} size={64} />
            <View style={{ position: 'absolute', right: -2, bottom: -2, width: 26, height: 26, borderRadius: 13, backgroundColor: colors.primary, borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={photoBusy ? 'spinner' : 'camera'} size={11} color="#fff" />
            </View>
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.head, fontSize: 17, color: colors.text }}>{user.first_name} {user.last_name}</Text>
            <P muted small>{user.roles.map((r) => ROLE[r] || r).join(' · ')}</P>
            <P muted small>{cand ? `N° ${user.student.candidate_number} · ${user.student.school_name}` : user.school?.name}</P>
            <Pressable onPress={choosePhoto} disabled={photoBusy} hitSlop={6}><Text style={{ fontFamily: fonts.semibold, color: colors.primary, fontSize: 13, marginTop: 4 }}>{user.avatar_url ? 'Changer la photo' : 'Ajouter une photo'}</Text></Pressable>
          </View>
        </View>
        {photoMsg && <View style={{ marginTop: 12 }}><Alert tone={photoMsg[0]}>{photoMsg[1]}</Alert></View>}
      </Card>
      <Card>
        <Link icon="bell" tint="blue" title="Notifications" onPress={() => router.push('/notifications')} />
        {cand && <Link icon="certificate" tint="amber" title="Mes certificats" onPress={() => router.push('/certificats')} />}
        <Link icon="scale-balanced" tint="purple" title="Réclamations" onPress={() => router.push('/reclamations')} />
        <Link icon="comment-dots" tint="green" title="Donner mon avis" onPress={() => router.push('/avis')} />
        <Link icon="envelope" tint="blue" title="Contacter l’administration" onPress={() => router.push('/contact')} />
      </Card>
      <Card title="Changer de mot de passe">
        {msg && <Alert tone={msg[0]}>{msg[1]}</Alert>}
        <Input label="Mot de passe actuel" secureTextEntry value={f.current} onChangeText={(v) => setF({ ...f, current: v })} />
        <Input label="Nouveau mot de passe" secureTextEntry value={f.next} onChangeText={(v) => setF({ ...f, next: v })} placeholder="8 caractères, 1 majuscule, 1 chiffre" />
        <Input label="Confirmation" secureTextEntry value={f.confirm} onChangeText={(v) => setF({ ...f, confirm: v })} />
        <Button title="Mettre à jour" icon="key" onPress={change} loading={busy} disabled={!f.current || f.next.length < 8} />
      </Card>
      <Button title="Se déconnecter" icon="right-from-bracket" variant="outline" onPress={async () => { await logout(); router.replace('/login'); }} />
      {/* Assistance : appel direct en un toucher */}
      <Pressable onPress={() => Linking.openURL(CONTACT.phoneHref)} style={{ alignItems: 'center', marginTop: 18 }} accessibilityRole="link">
        <P muted small>Assistance</P>
        <Text style={{ fontFamily: fonts.bold, color: colors.primary, fontSize: 15 }}><Icon name="phone" size={13} color={colors.primary} /> {CONTACT.phone}</Text>
        <P muted small>{CONTACT.email}</P>
      </Pressable>
    </Screen>
  );
}
