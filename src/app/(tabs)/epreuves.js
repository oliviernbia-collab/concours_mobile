/**
 * Mes épreuves : liste des épreuves de qualification du candidat ;
 * affiche les consignes et fait accepter le règlement avant de démarrer le chronomètre.
 */
import { useCallback, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Alert, Badge, Button, Card, Empty, Icon, Loader, P, Screen, SubjectBadge } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { useApi } from '../../lib/useApi';
import { api } from '../../lib/api';
import { fmtDateTime } from '../../lib/format';
import { colors, fonts } from '../../lib/theme';

export default function Exams() {
  const { user } = useAuth();
  const { data, loading, refreshing, reload } = useApi('/exams');
  const [rules, setRules] = useState(null);
  const [accept, setAccept] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [now] = useState(() => Date.now()); // heure de référence pour « ouverte / à venir »
  // Rafraîchit la liste à chaque retour sur l'onglet (ex. après avoir rendu une copie).
  useFocusEffect(useCallback(() => { reload(); }, [reload]));

  // Démarre (ou reprend) l'épreuve côté serveur puis ouvre l'écran de passation.
  const start = async () => {
    setBusy(true); setError('');
    try {
      const r = await api('/attempts/start', { method: 'POST', body: { exam_id: rules.id, accept_rules: true } });
      setRules(null);
      router.push(`/epreuve/${r.attempt_id}`);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  return (
    <Screen refreshing={refreshing} onRefresh={reload}>
      {user.student?.status !== 'verified' && <Alert tone="warning">Votre inscription n’est pas encore vérifiée : vous ne pouvez pas composer.</Alert>}
      {loading ? <Loader /> : !data?.length ? <Empty icon="file-lines" title="Aucune épreuve programmée" /> : data.map((e) => {
        const a = e.attempt;
        const upcoming = new Date(e.window_start).getTime() > now;
        return (
          <Card key={e.id}>
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <SubjectBadge color={e.color} icon={e.icon} size={42} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fonts.head, fontSize: 15.5, color: colors.text }}>{e.subject}</Text>
                <P muted small numberOfLines={1}>{e.title}</P>
              </View>
              {a?.submitted_at ? <Badge status="submitted" label="Rendue" /> : a?.status === 'in_progress' ? <Badge status="in_progress" /> : e.is_open ? <Badge status="open" /> : <Badge status={upcoming ? 'upcoming' : 'closed'} />}
            </View>
            <View style={{ flexDirection: 'row', marginTop: 14, gap: 10 }}>
              <View style={{ flex: 1 }}><P muted small>Ouverture</P><P small style={{ fontFamily: fonts.semibold }}>{fmtDateTime(e.window_start)}</P></View>
              <View style={{ flex: 1 }}><P muted small>Fermeture</P><P small style={{ fontFamily: fonts.semibold }}>{fmtDateTime(e.window_end)}</P></View>
              <View><P muted small>Durée</P><P small style={{ fontFamily: fonts.semibold }}>{e.duration_minutes} min</P></View>
            </View>
            {e.can_start && (
              <View style={{ marginTop: 14 }}>
                {a?.status === 'in_progress'
                  ? <Button title="Reprendre l’épreuve" icon="rotate" onPress={() => router.push(`/epreuve/${a.id}`)} />
                  : <Button title="Commencer" icon="pen-to-square" onPress={() => { setAccept(false); setError(''); setRules(e); }} />}
              </View>
            )}
          </Card>
        );
      })}

      {/* Fenêtre des consignes avant le démarrage */}
      <Modal visible={!!rules} animationType="slide" transparent onRequestClose={() => setRules(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.45)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '88%' }}>
            <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>
              <Text style={{ fontFamily: fonts.headBlack, fontSize: 19, color: colors.text, marginBottom: 12 }}>Avant de commencer</Text>
              {rules && <Alert tone="warning">Durée : {rules.duration_minutes} minutes dès le démarrage, dans la limite de la fermeture ({fmtDateTime(rules.window_end)}). Le temps est calculé par le serveur et continue de s’écouler si vous quittez l’application.</Alert>}
              <P style={{ marginBottom: 10 }}>{rules?.instructions}</P>
              {['Réponses enregistrées automatiquement.', 'En cas de coupure, reconnectez-vous pour reprendre.', 'Soumission automatique à l’échéance. Une seule copie.', 'Toute fraude entraîne l’annulation de la copie.'].map((t) => (
                <View key={t} style={{ flexDirection: 'row', gap: 8, marginBottom: 6 }}><Icon name="circle-check" color={colors.success} size={13} style={{ marginTop: 4 }} /><P small style={{ flex: 1 }}>{t}</P></View>
              ))}
              <Pressable onPress={() => setAccept(!accept)} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginVertical: 16 }} accessibilityRole="checkbox" accessibilityState={{ checked: accept }}>
                <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: accept ? colors.primary : colors.border, backgroundColor: accept ? colors.primary : '#fff', alignItems: 'center', justifyContent: 'center' }}>
                  {accept && <Icon name="check" color="#fff" size={12} />}
                </View>
                <P style={{ flex: 1 }}>J’ai lu les consignes et j’accepte le règlement de l’épreuve.</P>
              </Pressable>
              {!!error && <Alert tone="danger">{error}</Alert>}
              <Button title="Démarrer le chronomètre" icon="stopwatch" onPress={start} disabled={!accept} loading={busy} />
              <Button title="Plus tard" variant="outline" onPress={() => setRules(null)} style={{ marginTop: 10 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
