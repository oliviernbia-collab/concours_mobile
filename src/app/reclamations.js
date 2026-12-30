/**
 * Suivi des réclamations et décisions du jury.
 */
import { Text, View } from 'react-native';
import { Badge, Card, Empty, Loader, P, Screen } from '../components/ui';
import { useApi } from '../lib/useApi';
import { fmtDateTime, fmtScore } from '../lib/format';
import { colors, fonts } from '../lib/theme';

export default function Appeals() {
  const { data, loading, refreshing, reload } = useApi('/appeals');
  return (
    <Screen refreshing={refreshing} onRefresh={reload}>
      {loading ? <Loader /> : !data?.length ? <Empty icon="scale-balanced" title="Aucune réclamation" /> : data.map((a) => (
        <Card key={a.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontFamily: fonts.head, fontSize: 15, color: colors.text }}>{a.subject}</Text>
            <Badge status={a.status} />
          </View>
          {a.first_name && <P muted small>{a.last_name} {a.first_name} · {a.candidate_number}</P>}
          <P small style={{ marginTop: 8 }}>{a.reason}</P>
          <P muted small style={{ marginTop: 6 }}>Déposée le {fmtDateTime(a.created_at)} · note {fmtScore(a.score_before, a.max_score)}{a.score_after != null && Number(a.score_after) !== Number(a.score_before) ? ` → ${fmtScore(a.score_after, a.max_score)}` : ''}</P>
          {a.decision && <View style={{ marginTop: 10, padding: 10, borderRadius: 10, backgroundColor: colors.surface2 }}><P small style={{ fontFamily: fonts.semibold }}>Décision du jury</P><P small>{a.decision}</P></View>}
        </Card>
      ))}
    </Screen>
  );
}
