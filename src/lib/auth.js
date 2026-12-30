/**
 * Contexte d'authentification de l'application mobile : utilisateur connecté, connexion, déconnexion.
 * L'application est réservée aux candidats et aux responsables d'établissement.
 */
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, loadToken, saveToken, setUnauthorizedHandler } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // Recharge le profil depuis l'API.
  const refresh = useCallback(async () => {
    try {
      const { user: u } = await api('/auth/me');
      setUser(u);
    } catch (e) {
      if (e.status === 401) { await saveToken(null); setUser(null); }
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(async () => { await saveToken(null); setUser(null); });
    (async () => {
      if (await loadToken()) await refresh();
      setReady(true);
    })();
  }, [refresh]);

  // Connexion : refuse les rôles qui doivent utiliser le site web.
  // Connexion. Si la double authentification est activée, renvoie { mfa_required, mfa_token } :
  // l'écran demande alors le code à 6 chiffres et appelle verifyMfa().
  const login = async (identifier, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { identifier, password } });
    if (data.mfa_required) return data;
    return openSession(data);
  };

  const verifyMfa = async (mfaToken, code) => openSession(await api('/auth/mfa', { method: 'POST', body: { mfa_token: mfaToken, code } }));

  // Ouvre la session après vérification du rôle autorisé sur mobile
  const openSession = async (data) => {
    if (!data.user.roles.some((r) => ['candidat', 'etablissement'].includes(r))) {
      throw new Error("L'application mobile est réservée aux candidats et aux établissements. Utilisez le site web pour les autres espaces.");
    }
    await saveToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => { await saveToken(null); setUser(null); };

  return <AuthContext.Provider value={{ user, ready, login, verifyMfa, logout, refresh }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
export const isCandidate = (u) => !!u?.student && u.roles.includes('candidat');
