# Little Ethiopia — Architecture

> Discover Ethiopia. Experience Our Cultures. Learn Through Stories.

Little Ethiopia is an Ethiopian cultural storytelling and learning app for children aged 3–10.
It has three applications that talk to each other only through a documented REST API.

```
 ┌───────────────────────┐        HTTPS / JSON         ┌──────────────────────────┐
 │  mobile/ (Flutter)    │ ──────────────────────────▶ │                          │
 │  Android first, iOS   │   /api/v1/...               │  backend/ (Node.js)      │
 │  later. Offline cache │                             │  Express 5 REST API      │      ┌──────────────┐
 │  (SQLite, later phase)│                             │  Prisma ORM              │ ───▶ │ MySQL 8      │
 └───────────────────────┘                             │  Validation (Zod)        │      └──────────────┘
                                                       │  Auth + RBAC             │
 ┌───────────────────────┐        HTTPS / JSON         │                          │      ┌──────────────┐
 │  admin/ (React+Vite)  │ ──────────────────────────▶ │                          │ ───▶ │ Object store │
 │  Tailwind, React Query│                             └──────────────────────────┘      │ (Cloudinary) │
 └───────────────────────┘                                                                └──────────────┘
```

## Ground rules

| Rule | How it is enforced |
|---|---|
| Clients never touch the database | Only `backend/` has database credentials. The mobile app and the admin dashboard only know the API base URL. |
| All schema changes are migrations | `backend/prisma/schema.prisma` + `backend/prisma/migrations/`. CI applies migrations to a fresh MySQL on every push. |
| Large media is not stored in MySQL | MySQL stores URLs/metadata. The files go to Cloudinary or compatible object storage (from the media phase on). |
| Secrets come from environment variables | `.env` files are git-ignored. Each app has a committed `.env.example`. Mobile `env/*.json` files contain only non-secret settings (API URL, environment name). |
| JavaScript, not TypeScript | Backend and admin are plain JavaScript (ES modules). |
| Versioned API | All routes live under `/api/v1`. Breaking changes get a new version prefix. |

## Repository layout

```
.
├── mobile/        Flutter app (package: little_ethiopia)
├── admin/         React + Vite administration dashboard
├── backend/       Node.js + Express REST API, Prisma schema and migrations
├── database/      MySQL setup helpers (SQL script, Docker Compose)
├── docs/          Architecture, setup, design system, roadmap
├── prototype/     Earlier static HTML storybook prototype (reference only)
└── .github/       CI workflow
```

## Backend (`backend/`)

- **Runtime:** Node.js 20+ (22 recommended), ES modules.
- **Framework:** Express 5.
- **ORM:** Prisma 6 with the `mysql` provider.
- **Validation:** Zod schemas through the `validate()` middleware. Invalid input returns `422 VALIDATION_ERROR` with per-field details.
- **Security middleware:** Helmet (security headers), CORS allow-list from `CORS_ORIGINS`, JSON body limit (100 kB), `X-Powered-By` disabled.
- **Logging:** pino + pino-http. Every request gets an `X-Request-Id`. Authorization headers, cookies, passwords and tokens are redacted from logs.
- **Errors:** one centralized error handler. Every error response has this shape:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Some fields are invalid", "details": [{ "field": "email", "message": "Invalid email" }], "requestId": "…" } }
```

- **Config:** `src/config/env.js` validates every environment variable at startup and fails fast with a readable message.

```
backend/src/
├── app.js                 createApp(): middleware + routes (used by server and tests)
├── server.js              starts HTTP server, checks DB, graceful shutdown
├── config/                env validation, logger
├── lib/                   prisma client, shared helpers
├── middleware/            validate, error handler
├── modules/<feature>/     routes, schemas, services per feature
└── routes/v1.js           mounts feature routers under /api/v1
```

### Endpoints (Phase 1)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/v1/health` | none | Service status and MySQL connectivity. Returns `200 ok`, or `503 degraded` if MySQL is unreachable. Exposes no hostnames or credentials. |

Example response:

```json
{
  "status": "ok",
  "service": "little-ethiopia-api",
  "version": "0.2.0",
  "environment": "development",
  "uptimeSeconds": 12,
  "timestamp": "2026-11-30T10:14:30.100Z",
  "checks": { "database": { "status": "up", "latencyMs": 2 } }
}
```

## Admin dashboard (`admin/`)

- React 19 + Vite, JavaScript.
- **Routing:** React Router 7 (`src/router.jsx`).
- **Server state:** TanStack React Query.
- **HTTP:** Axios client in `src/services/apiClient.js`. `toApiError()` turns any failure into `{ status, code, message, details }`.
- **Forms:** React Hook Form + Zod (`@hookform/resolvers`).
- **Styling:** Tailwind CSS v4. Design tokens are in `src/index.css` (`@theme`).
- **Icons:** lucide-react.
- **Layout:** `AppLayout` = `Sidebar` + `Header` + `<main>`. On small screens the sidebar becomes a slide-in drawer.
- **Navigation rule:** the sidebar lists only pages that exist. No placeholder links.

## Mobile app (`mobile/`)

- Flutter 3.50 (Dart 3.14). Android is the first target, and the `ios/` project is kept ready for later.
- Material widgets come from the `material_ui` package. Flutter 3.47+ moved Material and Cupertino out of the core SDK, and `package:flutter/material.dart` is deprecated.
- **State management:** Riverpod 3.
- **Navigation:** go_router (`lib/app/router.dart`).
- **HTTP:** Dio (`lib/core/network/api_client.dart`). Failures are converted to `ApiException`.
- **Localization:** `flutter gen-l10n` with ARB files in `lib/l10n/` for `en`, `am` and `om`.
  - Flutter has no built-in Afaan Oromoo Material strings. `core/l10n/fallback_localizations.dart` supplies English for Flutter's own widget strings, such as date pickers. All app text still comes from `app_om.arb`.
- **Fonts:** bundled, so they work offline.
  - Nunito covers Latin script: English and Afaan Oromoo (Qubee).
  - Noto Sans Ethiopic covers Ge'ez script (Amharic). It is set as the fallback font for the whole theme.
- **Environments:** `--dart-define-from-file=env/<name>.json`. These files hold `APP_ENV` and `API_BASE_URL`, and never secrets.
- **Folder structure:** organized by feature.

```
mobile/lib/
├── main.dart                    bootstraps SharedPreferences + ProviderScope
├── app/                         MaterialApp.router, GoRouter
├── core/
│   ├── config/                  AppConfig (environment, API URL)
│   ├── network/                 Dio client, ApiException
│   ├── theme/                   colors, spacing, ThemeData
│   ├── l10n/                    supported languages, locale controller, Oromo fallback
│   └── widgets/                 AppButton, AppPage, BrandLogo, TibebRibbon, LanguagePicker
├── features/<feature>/
│   ├── data/                    repositories (API calls)
│   └── presentation/            screens and widgets
└── l10n/                        app_en.arb, app_am.arb, app_om.arb (+ generated code)
```

## Cultural content principles (apply to every phase)

- Ethiopia has many cultural communities. The data model must not tie a community to exactly one administrative region. Communities and regions will have a many-to-many relationship.
- Facts must have references.
- Fictional characters are clearly separated from historical people.
- AI-assisted content stays unpublished until authorized human reviewers (cultural and language reviewers) approve it.
