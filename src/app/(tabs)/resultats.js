/**
 * Résultats : pour le candidat, ses notes publiées, son rang et le dépôt de réclamation ;
 * pour l'établissement, les résultats publiés de ses élèves par épreuve.
 */
import { useState } from 'react';
import { Modal, Text, TextInput, View } from 'react-native';
import { Alert, Badge, Button, Card, Divider, Empty, Loader, P, Screen, SubjectBadge } from '../../components/ui';
import { isCandidate, useAuth } from '../../lib/auth';
import { useApi } from '../../lib/useApi';
import { api } from '../../lib/api';
import { fmtDateTime, fmtScore } from '../../lib/format';
import { colors, fonts } from '../../lib/theme';

// Résultats du candidat.
function Mine() {
  const { data, loading, refreshing, reload } = useApi('/results/mine');
  const [appeal, setAppeal] = useState(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  // Envoi d'une réclamation motivée (20 caractères minimum).
  const send = async () => {
    setBusy(true); setMsg('');
    try { await api('/appeals', { method: 'POST', body: { result_id: appeal.id, reason } }); setAppeal(null); setReason(''); reload(); }
    catch (e) { setMsg(e.message); } finally { setBusy(false); }
  };
  return (
    <Screen refreshing={refreshing} onRefresh={reload}>
      {loading ? <Loader /> : !data?.length ? <Empty icon="chart-column" title="Aucun résultat publié" text="Vos notes apparaîtront après la publication officielle." /> : data.map((r) => (
        <Card key={r.id}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <SubjectBadge color={r.color} icon={r.icon} />
            <Text style={{ flex: 1, fontFamily: fonts.head, fontSize: 15.5, color: colors.text }}>{r.subject}</Text>
            <Badge status={r.results_final ? 'final' : 'provisional'} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 12 }}>
            <Text style={{ fontFamily: fonts.headBlack, fontSize: 36, color: colors.navy }}>{Number(r.score).toLocaleString('fr-FR')}</Text>
            <P muted>/ {r.max_score}</P>
          </View>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: '#EDF0F6', marginVertical: 10 }}>
            <View style={{ width: `${(r.score / r.max_score) * 100}%`, height: 8, borderRadius: 4, backgroundColor: r.color }} />
          </View>
          {!!r.qualified && <Alert tone="success">Qualifié(e) pour la finale nationale !</Alert>}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><P muted small>Rang national</P><P small style={{ fontFamily: fonts.semibold }}>{r.national_rank ? `${r.national_rank}e / ${r.participants}` : 'Non publié'}</P></View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}><P muted small>Moyenne de l’épreuve</P><P small style={{ fontFamily: fonts.semibold }}>{r.average}/100</P></View>
          <Divider />
          {r.appeal_status ? <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><P small>Réclamation :</P><Badge status={r.appeal_status} /></View>
            : r.can_appeal ? <><P muted small style={{ marginBottom: 8 }}>Réclamation possible jusqu’au {fmtDateTime(r.appeal_deadline)}</P><Button small variant="outline" icon="scale-balanced" title="Déposer une réclamation" onPress={() => { setMsg(''); setAppeal(r); }} /></>
            : <P muted small>{r.results_final ? 'Résultat définitif.' : 'Délai de réclamation expiré.'}</P>}
        </Card>
      ))}
      <Modal visible={!!appeal} transparent animationType="slide" onRequestClose={() => setAppeal(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.45)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 32 }}>
            <Text style={{ fontFamily: fonts.headBlack, fontSize: 18, color: colors.text, marginBottom: 10 }}>Réclamation — {appeal?.subject}</Text>
            <Alert tone="info">Une seule réclamation par épreuve. Le jury rendra une décision motivée.</Alert>
            <TextInput multiline value={reason} onChangeText={setReason} placeholder="Motif détaillé (20 caractères minimum)" placeholderTextColor={colors.muted2} textAlignVertical="top"
              style={{ minHeight: 130, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, fontFamily: fonts.regular, fontSize: 15, marginBottom: 12 }} />
            {!!msg && <Alert tone="danger">{msg}</Alert>}
            <Button title="Envoyer" icon="paper-plane" onPress={send} loading={busy} disabled={reason.trim().length < 20} />
            <Button title="Annuler" variant="outline" onPress={() => setAppeal(null)} style={{ marginTop: 10 }} />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

// Résultats de l'établissement, groupés par épreuve.
function School() {
  const { data, loading, refreshing, reload } = useApi('/results/school');
  const groups = (data || []).reduce((g, r) => ((g[r.title] ||= []).push(r), g), {});
  return (
    <Screen refreshing={refreshing} onRefresh={reload}>
      {loading ? <Loader /> : !data?.length ? <Empty icon="chart-column" title="Aucun résultat publié" /> : Object.entries(groups).map(([title, rows]) => (
        <Card key={title} title={title} subtitle={`${rows.length} candidat(s) · moyenne ${(rows.reduce((s, r) => s + r.score, 0) / rows.length).toFixed(1)}/100`}>
          {rows.map((r) => (
            <View key={r.candidate_number} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 9, borderTopWidth: 1, borderTopColor: colors.border }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fonts.semibold, color: colors.text }}>{r.last_name} {r.first_name}</Text>
                <P muted small>{r.candidate_number}{r.national_rank ? ` · ${r.national_rank}e national` : ''}</P>
              </View>
              <Text style={{ fontFamily: fonts.bold, color: colors.text }}>{fmtScore(r.score, r.max_score)}</Text>
            </View>
          ))}
        </Card>
      ))}
    </Screen>
  );
}

// Choix de la vue selon le rôle.
export default function Results() {
  const { user } = useAuth();
  return isCandidate(user) ? <Mine /> : <School />;
}
