/**
 * Notifications reçues (convocations, résultats, réclamations…).
 */
import { Text, View } from 'react-native';
import { Button, Empty, Icon, Loader, P, Screen } from '../components/ui';
import { useApi } from '../lib/useApi';
import { api } from '../lib/api';
import { timeAgo } from '../lib/format';
import { colors, fonts } from '../lib/theme';

export default function Notifications() {
  const { data, loading, refreshing, reload } = useApi('/notifications');
  const readAll = async () => { await api('/notifications/read-all', { method: 'POST' }).catch(() => {}); reload(); };
  return (
    <Screen refreshing={refreshing} onRefresh={reload}>
      {data?.unread > 0 && <Button small variant="soft" icon="check" title="Tout marquer comme lu" onPress={readAll} style={{ alignSelf: 'flex-end', marginBottom: 12 }} />}
      {loading ? <Loader /> : !data?.data?.length ? <Empty icon="bell" title="Aucune notification" /> : data.data.map((n) => (
        <View key={n.id} style={{ flexDirection: 'row', gap: 12, padding: 14, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: colors.border, backgroundColor: n.read_at ? '#fff' : colors.primary50 }}>
          <Icon name="bell" color={colors.primary} size={15} style={{ marginTop: 3 }} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.semibold, color: colors.text }}>{n.title}</Text>
            <P small>{n.body}</P>
            <P muted small style={{ marginTop: 4 }}>{timeAgo(n.created_at)}</P>
          </View>
        </View>
      ))}
    </Screen>
  );
}
