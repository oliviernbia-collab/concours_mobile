/**
 * Convocations à la finale nationale : date, horaires, centre, place et code de la convocation.
 */
import { Text, View } from 'react-native';
import { Alert, Card, Empty, Icon, Loader, P, Screen } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { useApi } from '../../lib/useApi';
import { fmtDate } from '../../lib/format';
import { colors, fonts } from '../../lib/theme';

// Ligne « icône + libellé + valeur » de la convocation.
const Line = ({ icon, label, value }) => (
  <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 8 }}>
    <Icon name={icon} color={colors.muted} size={14} style={{ width: 18, marginTop: 3 }} />
    <View style={{ flex: 1 }}><P muted small>{label}</P><P style={{ fontFamily: fonts.semibold, color: colors.text }}>{value}</P></View>
  </View>
);

export default function Convocations() {
  const { user } = useAuth();
  const { data, loading, refreshing, reload } = useApi('/finals/my-convocations');
  return (
    <Screen refreshing={refreshing} onRefresh={reload}>
      {loading ? <Loader /> : !data?.length ? <Empty icon="id-card" title="Aucune convocation" text="Les finalistes sont convoqués après la publication officielle des classements." /> : data.map((c) => (
        <Card key={c.code} style={{ padding: 0, overflow: 'hidden' }}>
          <View style={{ flexDirection: 'row', height: 5 }}>
            <View style={{ flex: 1, backgroundColor: colors.orange }} /><View style={{ flex: 1, backgroundColor: '#fff' }} /><View style={{ flex: 1, backgroundColor: colors.green }} />
          </View>
          <View style={{ padding: 16 }}>
            <P muted small style={{ fontFamily: fonts.bold, letterSpacing: 0.8 }}>CONVOCATION — FINALE NATIONALE</P>
            <Text style={{ fontFamily: fonts.headBlack, fontSize: 20, color: colors.text, marginTop: 4 }}>{c.subject} · {c.level}</Text>
            <View style={{ alignItems: 'center', marginVertical: 16 }}>
              <View style={{ width: 120, height: 120, borderRadius: 16, borderWidth: 2, borderStyle: 'dashed', borderColor: '#D5DBE7', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="qrcode" size={60} color={colors.navy} />
              </View>
              <Text style={{ fontFamily: fonts.bold, fontSize: 16, marginTop: 8, color: colors.text, letterSpacing: 1 }}>{c.code}</Text>
            </View>
            <Line icon="user" label="Candidat" value={`${user.first_name} ${user.last_name} — n° ${user.student?.candidate_number}`} />
            <Line icon="calendar-days" label="Date" value={fmtDate(c.event_date, { weekday: 'long', month: 'long' })} />
            <Line icon="clock" label="Horaires" value={`${c.start_time.slice(0, 5)} – ${c.end_time.slice(0, 5)}`} />
            <Line icon="location-dot" label="Centre" value={`${c.venue}, ${c.city}${c.address ? ` — ${c.address}` : ''}`} />
            <Line icon="chair" label="Place" value={`N° ${c.seat_number}`} />
            {!!c.instructions && <View style={{ marginTop: 8 }}><Alert tone="info">{c.instructions}</Alert></View>}
          </View>
        </Card>
      ))}
    </Screen>
  );
}
