/**
 * Profil : informations du compte, raccourcis (notifications, certificats, réclamations, avis),
 * changement de mot de passe, déconnexion et contact d'assistance.
 */
import { useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Alert, Button, Card, Icon, Input, P, Screen, TintIcon } from '../../components/ui';
import { isCandidate, useAuth } from '../../lib/auth';
import { api, saveToken } from '../../lib/api';
import { colors, fonts } from '../../lib/theme';
import { CONTACT } from '../../lib/contact';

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
  const { user, logout } = useAuth();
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

  return (
    <Screen>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 54, height: 54, borderRadius: 14, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontFamily: fonts.headBlack, fontSize: 18 }}>{user.first_name[0]}{user.last_name[0]}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.head, fontSize: 17, color: colors.text }}>{user.first_name} {user.last_name}</Text>
            <P muted small>{user.roles.map((r) => ROLE[r] || r).join(' · ')}</P>
            <P muted small>{cand ? `N° ${user.student.candidate_number} · ${user.student.school_name}` : user.school?.name}</P>
          </View>
        </View>
      </Card>
      <Card>
        <Link icon="bell" tint="blue" title="Notifications" onPress={() => router.push('/notifications')} />
        {cand && <Link icon="certificate" tint="amber" title="Mes certificats" onPress={() => router.push('/certificats')} />}
        <Link icon="scale-balanced" tint="purple" title="Réclamations" onPress={() => router.push('/reclamations')} />
        <Link icon="comment-dots" tint="green" title="Donner mon avis" onPress={() => router.push('/avis')} />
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
