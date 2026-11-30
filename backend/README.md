# Little Ethiopia — Backend API

Node.js 22 · Express 5 · Prisma 6 · MySQL 8 · Zod · pino · Vitest

Setup on Windows is covered in [../docs/DEVELOPMENT_SETUP.md](../docs/DEVELOPMENT_SETUP.md#3-backend-api-backend). For design and conventions, see [../docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md).

```powershell
npm install
Copy-Item .env.example .env
Copy-Item .env.test.example .env.test
```

Then fill in `DATABASE_URL` in both files and run:

```powershell
npx prisma migrate deploy
npm run db:seed
npm run dev
```

The API is served at http://localhost:4000/api/v1.

| Script | What it does |
|---|---|
| `npm run dev` | Start with auto-reload |
| `npm start` | Start (production) |
| `npm test` | Vitest + Supertest against the `_test` database (migrations applied automatically) |
| `npm run lint` | ESLint |
| `npm run db:migrate -- --name x` | Create and apply a new migration (development) |
| `npm run db:deploy` | Apply pending migrations (CI / production) |
| `npm run db:seed` | Idempotent seed |
| `npm run db:studio` | Prisma Studio |

## Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/health` | Service and MySQL status (`200 ok` / `503 degraded`) |
