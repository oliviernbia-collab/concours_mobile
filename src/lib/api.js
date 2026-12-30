/**
 * Client HTTP vers l'API : déduit l'adresse du serveur, ajoute le jeton,
 * gère les délais d'attente (réseaux lents) et les erreurs.
 */
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { getItem, setItem, deleteItem } from './storage';

const TOKEN = 'cie_token';

/**
 * URL de l'API :
 * 1. EXPO_PUBLIC_API_URL ou app.json > extra.apiUrl si renseignés ;
 * 2. sinon l'hôte du serveur de développement Expo (même machine que le backend), port 4000 ;
 * 3. sinon localhost (émulateur Android : 10.0.2.2).
 */
function resolveApiUrl() {
  const explicit = process.env.EXPO_PUBLIC_API_URL || Constants.expoConfig?.extra?.apiUrl;
  if (explicit) return explicit.replace(/\/$/, '');
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  if (host) return `http://${host}:4000/api/v1`;
  if (Platform.OS === 'android') return 'http://10.0.2.2:4000/api/v1';
  return 'http://localhost:4000/api/v1';
}

export const API_URL = resolveApiUrl();

// Jeton en mémoire + action à exécuter quand la session expire (401).
let token = null;
let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

// Lecture / enregistrement du jeton dans le stockage sécurisé.
export async function loadToken() {
  token = await getItem(TOKEN);
  return token;
}
export async function saveToken(t) {
  token = t;
  if (t) await setItem(TOKEN, t);
  else await deleteItem(TOKEN);
}

// Erreur enrichie : message lisible, code HTTP et détails de validation.
export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/** Appel JSON avec délai d'expiration (réseaux lents) et gestion d'erreurs lisible. */
export async function api(path, { method = 'GET', body, timeout = 20000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  let res;
  try {
    res = await fetch(API_URL + path, {
      method,
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new ApiError(e.name === 'AbortError' ? 'Le serveur met trop de temps à répondre.' : 'Connexion impossible. Vérifiez votre réseau.', 0);
  } finally {
    clearTimeout(timer);
  }
  let data = null;
  try { data = await res.json(); } catch { /* réponse vide */ }
  if (!res.ok) {
    if (res.status === 401 && token && !path.startsWith('/auth/login')) onUnauthorized();
    const msg = data?.details?.length
      ? `${data.error} : ${data.details.map((d) => d.message).join(' ; ')}`
      : data?.error || 'Une erreur est survenue.';
    throw new ApiError(msg, res.status, data?.details);
  }
  return data;
}

export const fileUrl = (path) => `${API_URL}${path}`;
export const getToken = () => token;
