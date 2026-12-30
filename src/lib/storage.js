import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/**
 * Stockage du jeton : SecureStore (trousseau chiffré) sur iOS / Android,
 * stockage du navigateur sur le web où SecureStore n'existe pas.
 */
const web = Platform.OS === 'web';

export async function getItem(key) {
  try {
    if (web) return globalThis.localStorage?.getItem(key) ?? null;
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

export async function setItem(key, value) {
  try {
    if (web) globalThis.localStorage?.setItem(key, value);
    else await SecureStore.setItemAsync(key, value);
  } catch { /* stockage indisponible */ }
}

export async function deleteItem(key) {
  try {
    if (web) globalThis.localStorage?.removeItem(key);
    else await SecureStore.deleteItemAsync(key);
  } catch { /* stockage indisponible */ }
}
