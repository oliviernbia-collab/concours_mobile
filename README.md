# Concours Interscolaire d'Excellence — Application mobile

Application **React Native + Expo (SDK 58, Expo Router)** pour les **candidats** et les **responsables d'établissement** :
épreuves chronométrées par le serveur, sauvegarde hors ligne des réponses, résultats, réclamations,
convocations, certificats, avis.

Dépôts du projet :
- API : https://github.com/oliviernbia-collab/concours_backend (README complet, guides utilisateurs dans `docs/`)
- Web : https://github.com/oliviernbia-collab/concours_web
- Mobile : https://github.com/oliviernbia-collab/concours_mobile

## Démarrer

```bash
npm install
npx expo start            # scanner le QR code avec Expo Go
```

L'application contacte l'API sur la machine qui exécute `expo start`, port 4000 : le téléphone doit être
sur le même Wi-Fi. Pour une autre adresse : `EXPO_PUBLIC_API_URL=http://192.168.x.x:4000/api/v1 npx expo start`.

Vérifications : `npx expo lint` · Build : `npx eas-cli@latest build`.

## Repères dans le code

- `src/app/` : écrans (Expo Router) — `(tabs)/` barre d'onglets, `epreuve/[id].js` passation
- `src/lib/` : API, authentification, stockage sécurisé, thème · `src/components/ui.js` : composants

Chaque fichier commence par un commentaire en français décrivant son rôle.
