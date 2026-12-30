/**
 * Écran d'aiguillage : envoie vers les onglets si l'utilisateur est connecté, sinon vers la connexion.
 */
import { Redirect } from 'expo-router';
import { useAuth } from '../lib/auth';

export default function Index() {
  const { user } = useAuth();
  return <Redirect href={user ? '/(tabs)' : '/login'} />;
}
