# Carnet

Compte nutrition du jour (kcal, macros, tampon moyen / bien / très bien), avec un compte par personne et l'historique.

Déficit et activité sont annoncés dans l'app, pas codés. Pour en ajouter un : un routeur sous `backend/src/modules/`, le monter dans `backend/src/server.ts`, et passer `ready: true` dans `MODULES`.

```bash
cd backend && npm run dev
cd frontend && npm run dev
```

Ouvrir http://localhost:5173. Le front proxy `/api` vers le port 3000.
