/**
 * Écran « Donner mon avis » : note de 1 à 5 étoiles, catégorie et message.
 * L'avis est envoyé à l'API (rattaché au compte connecté) puis modéré par l'organisation.
 */
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Alert, Button, Card, Icon, P, Screen } from '../components/ui';
import { api } from '../lib/api';
import { colors, fonts } from '../lib/theme';

const CATEGORIES = [
  ['plateforme', 'Application'],
  ['epreuves', 'Épreuves'],
  ['organisation', 'Organisation'],
  ['suggestion', 'Suggestion'],
];
const LABELS = ['', 'Très décevant', 'Décevant', 'Correct', 'Bien', 'Excellent'];

export default function Feedback() {
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState('plateforme');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  // Envoi de l'avis
  const send = async () => {
    setBusy(true); setError('');
    try {
      const r = await api('/public/feedback', { method: 'POST', body: { rating, category, message, source: 'mobile' } });
      setDone(r.message);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  // Écran de remerciement
  if (done) {
    return (
      <Screen>
        <View style={{ alignItems: 'center', paddingVertical: 40 }}>
          <Icon name="circle-check" size={56} color={colors.success} />
          <Text style={{ fontFamily: fonts.headBlack, fontSize: 21, color: colors.text, marginTop: 16 }}>Merci pour votre avis !</Text>
          <P muted style={{ textAlign: 'center', marginVertical: 12 }}>{done}</P>
          <Button title="Retour" onPress={() => router.back()} style={{ alignSelf: 'stretch' }} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <Card title="Votre note" subtitle="Comment évaluez-vous le concours et l’application ?">
        {/* Sélecteur d'étoiles */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10, marginVertical: 6 }} accessibilityRole="radiogroup">
          {[1, 2, 3, 4, 5].map((n) => (
            <Pressable key={n} onPress={() => setRating(n)} hitSlop={6} accessibilityRole="radio" accessibilityState={{ checked: rating === n }} accessibilityLabel={`${n} étoile${n > 1 ? 's' : ''}`}>
              <Icon name="star" size={34} color={n <= rating ? '#F5B301' : '#D1D5DB'} />
            </Pressable>
          ))}
        </View>
        <P style={{ textAlign: 'center', fontFamily: fonts.semibold, color: rating ? colors.text : colors.muted }}>{rating ? LABELS[rating] : 'Touchez une étoile'}</P>
      </Card>

      <Card title="Votre avis concerne">
        {/* Catégories sous forme de pastilles */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {CATEGORIES.map(([k, l]) => (
            <Pressable key={k} onPress={() => setCategory(k)} accessibilityRole="radio" accessibilityState={{ checked: category === k }}
              style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1.5, borderColor: category === k ? colors.primary : colors.border, backgroundColor: category === k ? colors.primary50 : '#fff' }}>
              <Text style={{ fontFamily: fonts.semibold, color: category === k ? colors.primary : colors.text2, fontSize: 13 }}>{l}</Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <Card title="Votre message">
        <TextInput multiline value={message} onChangeText={setMessage} maxLength={2000} textAlignVertical="top"
          placeholder="Ce qui vous a plu, ce qu’il faudrait améliorer… (10 caractères minimum)" placeholderTextColor={colors.muted2}
          style={{ minHeight: 130, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, fontFamily: fonts.regular, fontSize: 15, color: colors.text }} />
        <P muted small style={{ textAlign: 'right', marginTop: 6 }}>{message.length}/2000</P>
      </Card>

      {!!error && <Alert tone="danger">{error}</Alert>}
      <Button title="Envoyer mon avis" icon="paper-plane" onPress={send} loading={busy} disabled={!rating || message.trim().length < 10} />
      <P muted small style={{ textAlign: 'center', marginTop: 12 }}>Seuls votre prénom et l’initiale de votre nom pourront être affichés après validation.</P>
    </Screen>
  );
}
