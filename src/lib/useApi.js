/**
 * Hook de chargement d'une ressource de l'API, avec « tirer pour rafraîchir ».
 * La requête est lancée dans l'effet ; l'état n'est mis à jour qu'à la réception de la réponse,
 * et une réponse arrivée après un changement de page (ou de chemin) est ignorée.
 */
import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

export function useApi(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [version, setVersion] = useState(0); // incrémenté pour relancer la requête

  useEffect(() => {
    if (!path) return undefined;
    let ignore = false; // vrai si l'écran a changé avant la réponse
    api(path)
      .then((d) => { if (!ignore) { setData(d); setError(null); } })
      .catch((e) => { if (!ignore) setError(e.message); })
      .finally(() => { if (!ignore) { setLoading(false); setRefreshing(false); } });
    return () => { ignore = true; };
  }, [path, version]);

  // Rechargement manuel (geste « tirer pour rafraîchir » ou retour sur l'écran)
  const reload = useCallback(() => { setRefreshing(true); setVersion((v) => v + 1); }, []);

  return { data, error, loading, refreshing, reload, setData };
}
