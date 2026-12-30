/**
 * Gabarit racine de l'application mobile : chargement des polices, écran de démarrage,
 * contexte d'authentification et pile de navigation (Stack) de tous les écrans.
 */
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans';
import { AuthProvider, useAuth } from '../lib/auth';
import { colors, fonts } from '../lib/theme';

// L'écran de démarrage reste affiché tant que les polices et la session ne sont pas prêtes.
SplashScreen.preventAutoHideAsync();

// Contenu principal : attend la session + les polices, puis affiche la navigation.
function Root() {
  const { ready } = useAuth();
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold,
  });
  const done = ready && (fontsLoaded || fontError);
  useEffect(() => { if (done) SplashScreen.hideAsync(); }, [done]);
  if (!done) return null;
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTitleStyle: { fontFamily: fonts.head, fontSize: 16, color: colors.text },
        headerTintColor: colors.primary,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      {/* Écrans de la pile (titres affichés dans la barre du haut) */}
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="epreuve/[id]" options={{ title: 'Épreuve', headerBackVisible: false, gestureEnabled: false }} />
      <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
      <Stack.Screen name="certificats" options={{ title: 'Mes certificats' }} />
      <Stack.Screen name="reclamations" options={{ title: 'Réclamations' }} />
      <Stack.Screen name="avis" options={{ title: 'Donner mon avis' }} />
      <Stack.Screen name="contact" options={{ title: 'Contacter l’administration' }} />
    </Stack>
  );
}

// Fournisseurs globaux : zones sûres (encoches), authentification, barre d'état.
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <Root />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
