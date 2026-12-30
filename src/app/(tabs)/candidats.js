/**
 * Liste des candidats de l'établissement (consultation et recherche).
 */
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Badge, Card, Empty, Input, Loader, P, Screen } from '../../components/ui';
import { useApi } from '../../lib/useApi';
import { colors, fonts } from '../../lib/theme';

/** Liste des candidats de l'établissement (consultation ; l'inscription se fait aussi sur le web). */
export default function Students() {
  const [q, setQ] = useState('');
  const { data, loading, refreshing, reload } = useApi(`/students?limit=200&q=${encodeURIComponent(q)}`);
  return (
    <Screen refreshing={refreshing} onRefresh={reload}>
      <Input icon="magnifying-glass" placeholder="Nom, prénom, n°…" value={q} onChangeText={setQ} autoCorrect={false} />
      {loading && !data ? <Loader /> : !data?.data?.length ? <Empty icon="users" title="Aucun candidat" /> : (
        <Card title={`${data.total} candidat(s)`}>
          {data.data.map((s) => (
            <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fonts.semibold, color: colors.text }}>{s.last_name} {s.first_name}</Text>
                <P muted small>{s.candidate_number} · {s.level}{s.series ? ` ${s.series}` : ''}{s.consent ? '' : ' · autorisation manquante'}</P>
              </View>
              <Badge status={s.status} />
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}
