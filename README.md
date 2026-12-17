# Tempo

Journal du jour. Le compte (inscription, session, profil) fait partie de la base de l'application. La nutrition est un module : kcal, macros, tampon moyen / bien / très bien, historique.

L'application est prévue pour recevoir d'autres modules. Pour l'instant il n'y en a qu'un, la nutrition. Un module ajouté vit sous `backend/src/modules/` et son routeur se monte dans `backend/src/server.ts`.

## Installer en local

Il faut Node.js 22 ou plus, npm, et Docker.

```bash
git clone <url-du-dépôt>
cd <dossier>
cp .env.example .env
docker compose up -d --wait
```

Le `.env` reste à la racine. Docker, l'API et Prisma le lisent. Les valeurs de l'exemple suffisent en local (MySQL `root` / `root`, base `carnet`).

```bash
cd backend
npm install
npx prisma db init
npm run dev
```

`prisma db init` crée les tables dans MySQL et signe le contrat. Si MySQL n'est pas encore prêt, relance cette commande.

Dans un autre terminal :

```bash
cd frontend
npm install
npm run dev
```

Ouvre http://localhost:5173. Le front envoie `/api` vers http://localhost:3000. phpMyAdmin est sur http://localhost:8080.
