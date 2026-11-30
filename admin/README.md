# Little Ethiopia — Admin dashboard

React 19 · Vite · JavaScript · Tailwind CSS v4 · React Router 7 · React Query · Axios · React Hook Form + Zod · lucide-react

```powershell
npm install
npm run dev
```

The dashboard runs at http://localhost:5173. The backend must be running on port 4000.

Sign in with a staff account. Create the first one with `npm run admin:create` in `backend/`.

| Script | What it does |
|---|---|
| `npm run dev` | Dev server on port 5173 |
| `npm run build` | Production build into `dist/` (Vercel; SPA rewrites in `vercel.json`) |
| `npm test` | Vitest + Testing Library |
| `npm run lint` | oxlint |

The API URL comes from `VITE_API_BASE_URL`. `.env.development` sets it for local use, and Vercel sets it as a project environment variable. Never put secrets in `VITE_*` variables: they are shipped to the browser.

```
src/
├── auth/                AuthProvider, useAuth, route guards, permission constants
├── components/forms/    TextField, SelectField, FormAlert, server-error mapping
├── components/layout/   Sidebar, Header, Logo, AccountMenu, navigation (permission-filtered)
├── components/ui/       Button, Card, StatusBadge, PageHeader
├── layouts/             AppLayout
├── pages/               one file per route
├── services/            apiClient (axios) + one service per API area
└── test/                test setup and helpers
```
