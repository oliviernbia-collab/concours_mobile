/**
 * Écran « Contacter l'administration » : message envoyé directement au super administrateur.
 * Le message est rattaché au compte connecté ; la réponse arrive dans les notifications.
 */
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Alert, Button, Card, Icon, P, Screen } from '../components/ui';
import { api } from '../lib/api';
import { colors, fonts } from '../lib/theme';

// Objets proposés en pastilles
const SUBJECTS = ['Inscription', 'Accès à mon compte', 'Épreuves en ligne', 'Résultats et réclamations', 'Autre question'];

export default function Contact() {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const send = async () => {
    setBusy(true); setError('');
    try {
      const r = await api('/public/contact', { method: 'POST', body: { subject, message, source: 'mobile' } });
      setDone(r.message);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  // Confirmation d'envoi
  if (done) {
    return (
      <Screen>
        <View style={{ alignItems: 'center', paddingVertical: 40 }}>
          <Icon name="circle-check" size={56} color={colors.success} />
          <Text style={{ fontFamily: fonts.headBlack, fontSize: 21, color: colors.text, marginTop: 16 }}>Message envoyé</Text>
          <P muted style={{ textAlign: 'center', marginVertical: 12 }}>{done} La réponse apparaîtra dans vos notifications.</P>
          <Button title="Retour" onPress={() => router.back()} style={{ alignSelf: 'stretch' }} />
        </View>
      </Screen>
    );
  }

  const field = { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, fontFamily: fonts.regular, fontSize: 15, color: colors.text };
  return (
    <Screen>
      <Card title="Objet" subtitle="Votre message est transmis directement au super administrateur.">
        {/* Objets proposés : un toucher remplit le champ */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {SUBJECTS.map((s) => (
            <Pressable key={s} onPress={() => setSubject(s)} accessibilityRole="radio" accessibilityState={{ checked: subject === s }}
              style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1.5, borderColor: subject === s ? colors.primary : colors.border, backgroundColor: subject === s ? colors.primary50 : '#fff' }}>
              <Text style={{ fontFamily: fonts.semibold, color: subject === s ? colors.primary : colors.text2, fontSize: 13 }}>{s}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput value={subject} onChangeText={setSubject} maxLength={160} placeholder="Ou saisissez votre objet" placeholderTextColor={colors.muted2} style={field} accessibilityLabel="Objet du message" />
      </Card>

      <Card title="Votre message">
        <TextInput multiline value={message} onChangeText={setMessage} maxLength={3000} textAlignVertical="top"
          placeholder="Décrivez votre demande (10 caractères minimum)" placeholderTextColor={colors.muted2}
          style={[field, { minHeight: 150 }]} accessibilityLabel="Votre message" />
        <P muted small style={{ textAlign: 'right', marginTop: 6 }}>{message.length}/3000</P>
      </Card>

      {!!error && <Alert tone="danger">{error}</Alert>}
      <Button title="Envoyer" icon="paper-plane" onPress={send} loading={busy} disabled={subject.trim().length < 3 || message.trim().length < 10} />
    </Screen>
  );
}
