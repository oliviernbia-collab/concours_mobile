/**
 * Barre d'onglets en bas de l'écran. Les onglets affichés dépendent du rôle :
 * candidat (Accueil, Épreuves, Résultats, Finale, Profil) ou établissement (Accueil, Candidats, Résultats, Profil).
 */
import { Redirect, router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Pressable, View, Text } from 'react-native';
import { Icon } from '../../components/ui';
import { isCandidate, useAuth } from '../../lib/auth';
import { useApi } from '../../lib/useApi';
import { colors, fonts } from '../../lib/theme';

// Cloche des notifications (en haut à droite) avec le nombre de non lues.
function BellButton() {
  const { data } = useApi('/notifications');
  return (
    <Pressable onPress={() => router.push('/notifications')} style={{ marginRight: 16, padding: 6 }} accessibilityLabel="Notifications" hitSlop={8}>
      <Icon name="bell" solid={false} size={18} color={colors.text2} />
      {data?.unread > 0 && (
        <View style={{ position: 'absolute', top: 0, right: 0, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 }}>
          <Text style={{ color: '#fff', fontSize: 9.5, fontFamily: fonts.bold }}>{data.unread}</Text>
        </View>
      )}
    </Pressable>
  );
}

// Icône Font Awesome d'un onglet.
const tabIcon = (name) => {
  const TabIcon = ({ color, size }) => <Icon name={name} color={color} size={size - 4} />;
  return TabIcon;
};

export default function TabsLayout() {
  const { user } = useAuth();
  if (!user) return <Redirect href="/login" />;
  const cand = isCandidate(user);
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 11 },
        tabBarStyle: { borderTopColor: colors.border },
        headerStyle: { backgroundColor: colors.surface },
        headerTitleStyle: { fontFamily: fonts.head, fontSize: 17, color: colors.text },
        headerShadowVisible: false,
        headerRight: () => <BellButton />,
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      {/* href: null masque un onglet pour le rôle courant */}
      <Tabs.Screen name="index" options={{ title: 'Accueil', tabBarIcon: tabIcon('house') }} />
      <Tabs.Screen name="epreuves" options={{ title: 'Épreuves', tabBarIcon: tabIcon('pen-to-square'), href: cand ? undefined : null }} />
      <Tabs.Screen name="candidats" options={{ title: 'Candidats', tabBarIcon: tabIcon('users'), href: cand ? null : undefined }} />
      <Tabs.Screen name="resultats" options={{ title: 'Résultats', tabBarIcon: tabIcon('chart-column') }} />
      <Tabs.Screen name="convocations" options={{ title: 'Finale', tabBarIcon: tabIcon('id-card'), href: cand ? undefined : null }} />
      <Tabs.Screen name="profil" options={{ title: 'Profil', tabBarIcon: tabIcon('user') }} />
    </Tabs>
  );
}
