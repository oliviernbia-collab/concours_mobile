import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { Alert, Button, Icon, Loader, P } from '../../components/ui';
import { api } from '../../lib/api';
import { fmtClock } from '../../lib/format';
import { colors, fonts } from '../../lib/theme';

// File d'attente des réponses conservée sur le téléphone (AsyncStorage) en cas de coupure.
const KEY = (id) => `cie_pending_${id}`;
const readPending = async (id) => { try { return JSON.parse((await AsyncStorage.getItem(KEY(id))) || '{}'); } catch { return {}; } };
const writePending = (id, v) => AsyncStorage.setItem(KEY(id), JSON.stringify(v)).catch(() => {});

/**
 * Passation sur mobile.
 * Le serveur fait foi pour le temps restant ; chaque réponse est mise en file sur l'appareil
 * (AsyncStorage) puis envoyée, et la file est rejouée au retour du réseau ou de l'application.
 */
export default function TakeExam() {
  const { id } = useLocalSearchParams();
  const [state, setState] = useState(null);
  const [error, setError] = useState('');
  const [answers, setAnswers] = useState({});
  const [current, setCurrent] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [sync, setSync] = useState('ok');
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const deadline = useRef(0);
  const pending = useRef({});
  const timer = useRef(null);
  const finished = useRef(false);

  // Envoi des réponses en attente ; chaque accusé du serveur resynchronise le chronomètre.
  const flush = useCallback(async () => {
    const items = Object.entries(pending.current).map(([qid, v]) => ({ question_id: Number(qid), choice_id: v.choice_id ?? null, text_answer: v.text_answer ?? null }));
    if (!items.length || finished.current) { setSync('ok'); return true; }
    setSync('saving');
    try {
      const r = await api(`/attempts/${id}/answers`, { method: 'PUT', body: { answers: items } });
      for (const it of items) {
        const cur = pending.current[it.question_id];
        if (cur && (cur.choice_id ?? null) === it.choice_id && (cur.text_answer ?? null) === it.text_answer) delete pending.current[it.question_id];
      }
      await writePending(id, pending.current);
      deadline.current = Date.now() + r.remaining_seconds * 1000; // resynchronisation serveur
      setSync(Object.keys(pending.current).length ? 'saving' : 'ok');
      return true;
    } catch (e) {
      if (e.status === 409) { finished.current = true; setDone(e.message); return false; }
      setSync('offline');
      return false;
    }
  }, [id]);

  // Chargement de la copie : questions, réponses enregistrées, réponses locales non envoyées.
  const load = useCallback(async () => {
    try {
      const d = await api(`/attempts/${id}`);
      if (d.attempt.submitted_at) { finished.current = true; setDone('Votre copie a déjà été soumise.'); return; }
      pending.current = await readPending(id);
      const saved = Object.fromEntries(d.answers.map((a) => [a.question_id, { choice_id: a.choice_id, text_answer: a.text_answer }]));
      setAnswers({ ...saved, ...pending.current });
      deadline.current = Date.now() + d.remaining_seconds * 1000;
      setRemaining(d.remaining_seconds);
      setState(d);
      if (Object.keys(pending.current).length) flush();
    } catch (e) { setError(e.message); }
  }, [id, flush]);

  // load() ne modifie l'état qu'après la réponse du serveur (await) : pas de rendu en cascade.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [load]);

  // Soumission définitive (manuelle, ou automatique à la fin du temps).
  const submit = useCallback(async (auto = false) => {
    if (finished.current) return;
    setSubmitting(true);
    await flush();
    try {
      await api(`/attempts/${id}/submit`, { method: 'POST' });
      finished.current = true;
      await AsyncStorage.removeItem(KEY(id)).catch(() => {});
      setDone(auto ? 'Temps écoulé : votre copie a été soumise automatiquement.' : 'Votre copie a bien été enregistrée.');
    } catch (e) {
      setError(e.message);
    } finally { setSubmitting(false); setConfirm(false); }
  }, [flush, id]);

  useEffect(() => {
    if (!state) return undefined;
    // Chronomètre affiché, nouvel essai d'envoi toutes les 10 s, écoute du réseau et du retour au premier plan.
    const tick = setInterval(() => {
      const left = Math.max(0, Math.round((deadline.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0 && !finished.current) submit(true);
    }, 1000);
    const retry = setInterval(() => { if (Object.keys(pending.current).length) flush(); }, 10000);
    const net = NetInfo.addEventListener((s) => { if (s.isConnected) flush(); else setSync('offline'); });
    // Au retour au premier plan : resynchroniser le temps avec le serveur.
    const app = AppState.addEventListener('change', async (st) => {
      if (st === 'active' && !finished.current) {
        await flush();
        try { const d = await api(`/attempts/${id}`); deadline.current = Date.now() + d.remaining_seconds * 1000; if (d.attempt.submitted_at) { finished.current = true; setDone('Temps écoulé : votre copie a été soumise.'); } } catch { /* hors ligne */ }
      }
    });
    const back = BackHandler.addEventListener('hardwareBackPress', () => true); // pas de retour accidentel
    return () => { clearInterval(tick); clearInterval(retry); net(); app.remove(); back.remove(); };
  }, [state, flush, submit, id]);

  // Enregistre une réponse localement puis l'envoie après un court délai.
  const setAnswer = (qid, value, delay = 150) => {
    if (finished.current) return;
    setAnswers((a) => ({ ...a, [qid]: value }));
    pending.current = { ...pending.current, [qid]: value };
    writePending(id, pending.current);
    setSync('saving');
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, delay);
  };

  // Écran final après soumission.
  if (done) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, padding: 20, justifyContent: 'center' }}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={{ alignItems: 'center', marginBottom: 20 }}><Icon name="circle-check" size={56} color={colors.success} /></View>
        <Text style={{ fontFamily: fonts.headBlack, fontSize: 22, textAlign: 'center', color: colors.text }}>Copie enregistrée</Text>
        <P muted style={{ textAlign: 'center', marginVertical: 12 }}>{done} Vos résultats seront disponibles après la publication officielle.</P>
        <Button title="Retour à mes épreuves" onPress={() => router.replace('/(tabs)/epreuves')} />
      </SafeAreaView>
    );
  }
  if (error && !state) return <View style={{ padding: 20 }}><Alert tone="danger">{error}</Alert><Button title="Retour" variant="outline" onPress={() => router.back()} /></View>;
  if (!state) return <Loader />;

  const qs = state.questions;
  const q = qs[current];
  const isDone = (x) => { const a = answers[x.id]; return !!(a && (a.choice_id || (a.text_answer && a.text_answer.trim()))); };
  const answered = qs.filter(isDone).length;
  const tColor = remaining <= 60 ? colors.danger : remaining <= 300 ? colors.warning : colors.primary;
  const tBg = remaining <= 60 ? colors.dangerBg : remaining <= 300 ? colors.warningBg : colors.primary50;
  const syncInfo = { ok: ['circle-check', colors.success, 'Enregistré'], saving: ['cloud-arrow-up', colors.primary, 'Envoi…'], offline: ['triangle-exclamation', colors.danger, 'Hors ligne'] }[sync];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Stack.Screen options={{ title: state.exam.subject }} />
      {/* Barre du haut : chronomètre, état de synchronisation, bouton Terminer */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: tBg, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 }} accessibilityLabel={`Temps restant ${fmtClock(remaining)}`}>
          <Icon name="stopwatch" color={tColor} size={15} />
          <Text style={{ fontFamily: fonts.headBlack, fontSize: 20, color: tColor, fontVariant: ['tabular-nums'] }}>{fmtClock(remaining)}</Text>
        </View>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name={syncInfo[0]} color={syncInfo[1]} size={13} />
          <Text style={{ fontFamily: fonts.semibold, fontSize: 12.5, color: syncInfo[1] }}>{syncInfo[2]}</Text>
        </View>
        <Button small title="Terminer" icon="paper-plane" onPress={() => setConfirm(true)} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {sync === 'offline' && <Alert tone="warning">Connexion perdue. Continuez : vos réponses sont gardées sur le téléphone et seront envoyées au retour du réseau. Le temps continue de s’écouler.</Alert>}
        {/* Navigation rapide entre les questions (vert = répondue) */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 12 }}>
          {qs.map((x, i) => (
            <Pressable key={x.id} onPress={() => setCurrent(i)} accessibilityLabel={`Question ${i + 1}${isDone(x) ? ' répondue' : ''}`}
              style={{ width: 40, height: 40, borderRadius: 9, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center',
                borderColor: i === current ? colors.primary : isDone(x) ? '#A7E3CB' : colors.border, backgroundColor: isDone(x) ? colors.successBg : '#fff' }}>
              <Text style={{ fontFamily: fonts.bold, color: i === current ? colors.primary : isDone(x) ? colors.success : colors.muted }}>{i + 1}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: '#EDF0F6', marginBottom: 14 }}>
          <View style={{ width: `${(answered / qs.length) * 100}%`, height: 6, borderRadius: 3, backgroundColor: colors.primary }} />
        </View>

        <View style={{ backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 18 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: fonts.bold, fontSize: 12, color: colors.primary, letterSpacing: 0.6 }}>QUESTION {current + 1} / {qs.length}</Text>
            <P muted small>{q.points} pts</P>
          </View>
          <Text style={{ fontFamily: fonts.medium, fontSize: 16.5, lineHeight: 25, color: colors.text, marginVertical: 14 }}>{q.content}</Text>
          {q.type === 'mcq' ? q.choices.map((c, i) => {
            const sel = answers[q.id]?.choice_id === c.id;
            return (
              <Pressable key={c.id} onPress={() => setAnswer(q.id, { choice_id: sel ? null : c.id })} accessibilityRole="radio" accessibilityState={{ checked: sel }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 12, borderWidth: 1.5, marginBottom: 10,
                  borderColor: sel ? colors.primary : colors.border, backgroundColor: sel ? colors.primary50 : '#fff' }}>
                <View style={{ width: 30, height: 30, borderRadius: 8, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', borderColor: sel ? colors.primary : '#D5DBE7', backgroundColor: sel ? colors.primary : '#fff' }}>
                  <Text style={{ fontFamily: fonts.bold, color: sel ? '#fff' : colors.muted }}>{String.fromCharCode(65 + i)}</Text>
                </View>
                <Text style={{ flex: 1, fontFamily: fonts.regular, fontSize: 15, color: colors.text }}>{c.label}</Text>
              </Pressable>
            );
          }) : (
            <TextInput
              multiline
              value={answers[q.id]?.text_answer || ''}
              onChangeText={(t) => setAnswer(q.id, { text_answer: t }, 1500)}
              placeholder="Rédigez votre réponse…"
              placeholderTextColor={colors.muted2}
              textAlignVertical="top"
              style={{ minHeight: 220, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, fontFamily: fonts.regular, fontSize: 15, color: colors.text }}
            />
          )}
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
          <Button title="Précédente" icon="arrow-left" variant="outline" disabled={current === 0} onPress={() => setCurrent(current - 1)} style={{ flex: 1 }} />
          {current < qs.length - 1
            ? <Button title="Suivante" onPress={() => setCurrent(current + 1)} style={{ flex: 1 }} />
            : <Button title="Terminer" icon="check" variant="success" onPress={() => setConfirm(true)} style={{ flex: 1 }} />}
        </View>
        {!!error && <View style={{ marginTop: 12 }}><Alert tone="danger">{error}</Alert></View>}
      </ScrollView>

      {/* Confirmation avant la soumission définitive */}
      <Modal visible={confirm} transparent animationType="fade" onRequestClose={() => setConfirm(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.45)', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 20 }}>
            <Text style={{ fontFamily: fonts.headBlack, fontSize: 18, color: colors.text, marginBottom: 10 }}>Soumettre définitivement ?</Text>
            {answered < qs.length && <Alert tone="warning">{qs.length - answered} question(s) sans réponse.</Alert>}
            <P style={{ marginBottom: 16 }}>Une fois soumise, votre copie ne pourra plus être modifiée.</P>
            <Button title="Soumettre ma copie" icon="paper-plane" onPress={() => submit(false)} loading={submitting} />
            <Button title="Continuer l’épreuve" variant="outline" onPress={() => setConfirm(false)} style={{ marginTop: 10 }} />
          </View>
        </View>
      </Modal>
    </View>
  );
}
