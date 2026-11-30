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

### Endpoints

See **[API.md](API.md)** for the full reference. It covers health, parent authentication, child profiles, staff authentication and roles.

### Data model (Prisma, MySQL)

| Table | Purpose |
|---|---|
| `app_settings` | Key/value settings (seed markers) |
| `parents` | Parent/guardian accounts. Stores an argon2id password hash and the consent version and time. |
| `child_profiles` | Profiles owned by a parent: nickname, birth year/month, avatar, language, narration mode |
| `admin_users` | Staff accounts with one `AdminRole` each. `isActive` can be switched off. |
| `sessions` | One row per signed-in device or browser, for parents and staff. Stores the refresh-token hash, the previous hash (for reuse detection), the active child, expiry and revocation. |
| `password_reset_codes` | HMAC of a one-time reset code, with attempts, expiry and used-at |
| `regions` + `region_translations` | Administrative regions |
| `geographic_locations` + `location_translations` | Cities, towns, zones, landmarks and natural features inside a region (optional coordinates) |
| `cultural_communities` + `community_translations` | Communities: name, other names, summary per language |
| `community_locations` | Community ↔ region (+ optional location), with display order. **Many per community**: no single-region assumption. |
| `cultural_categories` + `category_translations` | The 14 topics: order, icon key, colour |
| `community_categories` | Community ↔ category (many-to-many) |
| `community_profiles` + `community_profile_translations` | Child-facing overview, using the editorial workflow. Flags: `isPlaceholder`, `isSample`. |
| `cultural_facts` + `fact_translations` | Short facts with an age range, using the editorial workflow |
| `cultural_sources`, `fact_sources`, `profile_sources` | References and the citations that link them to content |

| `media_assets` | Uploaded files (metadata only): kind, purpose, storage driver and key, URL, size, dimensions, duration, responsive `variants` |
| `stories` + `story_translations` | Story info, the editorial workflow, featured/sample flags |
| `story_communities`, `story_categories` | Many-to-many links |
| `story_characters` + `character_translations` | Reusable character references (image, clothing, consistency notes, fictional or historical) |
| `story_slides` + `slide_translations` | Pages with an explicit `position`, illustration and optional cultural fact |
| `slide_dialogue` + `dialogue_translations` | Character lines on a slide |
| `slide_narrations` | One audio track per slide per language (`media_assets`), with optional word `timings` |
| `story_bookmarks`, `reading_progress` | Per child: favourite or bookmarked page, and last page, completions and last read time |

**Multilingual pattern.**

- Every translatable entity has a `<entity>_translations` table with one row per language (`en`, `am`, `om`), unique on `(parentId, language)`.
- Structural records are soft-archived with `archivedAt`.
- Reviewable content uses `ContentStatus` (`DRAFT`, `IN_REVIEW`, `APPROVED`, `PUBLISHED`, `ARCHIVED`) plus review fields: submitted by/at, reviewed by/at, notes, published by/at.
- **Language review (Phase 5):** a `TranslationStatus` (`DRAFT`, `IN_REVIEW`, `APPROVED`, `REJECTED`) sits on `story_translations` (the language version header) and `fact_translations`. A version is shown to children only when it is `APPROVED`. `languageReport()` in `stories/story.shared.js` computes completeness, narration coverage and `isFullyMultilingual`.
- The workflow rules live in one place, `backend/src/lib/workflow.js`, and are reused for stories, quizzes and games.

The design is **data-minimised by design**. Children have no logins, no photos and no full date of birth. See [SECURITY.md](SECURITY.md).

### Authentication flow

```
Mobile:  POST /auth/login ─▶ { accessToken (15 min), refreshToken (30 days, rotating) }
         every request: Authorization: Bearer <access>
         401 ─▶ POST /auth/refresh { refreshToken } ─▶ new pair ─▶ retry once (single-flight)
         refresh rejected ─▶ tokens wiped ─▶ back to sign-in

Admin:   POST /admin/auth/login ─▶ { accessToken } + httpOnly cookie le_admin_rt (12 h, rotating)
         page reload ─▶ POST /admin/auth/refresh (cookie + X-Requested-With) ─▶ new access token
```

### Media storage

- `MEDIA_DRIVER=local` (development and tests):
  - Files are written to `UPLOAD_DIR` and served by the API at `/media`.
  - URLs are stored as relative paths and made absolute **per request**. The emulator then gets `http://10.0.2.2:4000/media/…`, while a browser gets `http://localhost:4000/media/…`.
- `MEDIA_DRIVER=cloudinary` (required in production, because Render disks are temporary):
  - Files are uploaded to Cloudinary.
  - Audio uses Cloudinary's `video` resource type.
- **Image processing (sharp):** rotate upright, strip metadata, convert to WebP, and create 480/960/1600 px variants. The mobile app picks the smallest variant that is sharp for the screen.
- **Illustration rule:** only uploaded files are allowed. The system has no stock-image or external-URL feature, and a slide without an illustration blocks publishing.

## Admin dashboard (`admin/`)

- React 19 + Vite, JavaScript.
- **Routing:** React Router 7 (`src/router.jsx`).
- **Server state:** TanStack React Query.
- **HTTP:** Axios client in `src/services/apiClient.js`. `toApiError()` turns any failure into `{ status, code, message, details }`.
- **Forms:** React Hook Form + Zod (`@hookform/resolvers`).
- **Styling:** Tailwind CSS v4. Design tokens are in `src/index.css` (`@theme`).
- **Icons:** lucide-react.
- **Layout:** `AppLayout` = `Sidebar` + `Header` + `<main>`. On small screens the sidebar becomes a slide-in drawer.
- **Navigation rule:** the sidebar lists only pages that exist, and only those the signed-in role may use. No placeholder links.
- **Auth:**
  - `src/auth/AuthContext.jsx` restores the session from the refresh cookie on load.
  - `RequireAuth`, `RedirectIfAuthenticated` and `RequirePermission` guard routes.
  - `apiClient` keeps the access token in memory and does single-flight refresh on 401.
- **Pages:**
  - `/login`
  - `/` (dashboard)
  - `/team` (staff list; Super Admins can create staff, change roles and disable accounts)
  - a 404 page
  - a "no access" page

## Mobile app (`mobile/`)

- Flutter 3.50 (Dart 3.14). Android is the first target, and the `ios/` project is kept ready for later.
- Material widgets come from the `material_ui` package. Flutter 3.47+ moved Material and Cupertino out of the core SDK, and `package:flutter/material.dart` is deprecated.
- **State management:** Riverpod 3.
- **Navigation:** go_router (`lib/app/router.dart`).
  - `authRedirect()` keeps signed-out users on public screens.
  - It sends signed-in parents to profile selection.
  - It requires an active child for `/child`.
- **HTTP:** Dio (`lib/core/network/api_client.dart`). Failures are converted to `ApiException`.
  - `AuthInterceptor` adds the Bearer token and refreshes once on 401, with parallel requests sharing a single refresh.
  - If the refresh is rejected, it clears the tokens and emits a session-expired event.
- **Secure storage:** tokens and the cached parent profile are kept in `flutter_secure_storage` (Android Keystore).
- **Localization:** `flutter gen-l10n` with ARB files in `lib/l10n/` for `en`, `am` and `om`.
  - Flutter has no built-in Afaan Oromoo Material strings. `core/l10n/fallback_localizations.dart` supplies English for Flutter's own widget strings, such as date pickers. All app text still comes from `app_om.arb`.
- **Fonts:** bundled, so they work offline.
  - Nunito covers Latin script: English and Afaan Oromoo (Qubee).
  - Noto Sans Ethiopic covers Ge'ez script (Amharic). It is set as the fallback font for the whole theme.
- **Environments:** `--dart-define-from-file=env/<name>.json`. These files hold `APP_ENV` and `API_BASE_URL`, and never secrets.
- **Narration:** `just_audio` behind the `NarrationPlayer` interface (`narrationPlayerFactoryProvider`), so widget tests use a fake player. Audio is cached with `LockCachingAudioSource`, and text is highlighted only when the track has timing data.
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
│   └── widgets/                 AppButton, AppPage, AppTextField, ErrorBanner, BrandLogo, TibebRibbon, LanguagePicker
├── features/
│   ├── welcome/                 welcome screen, API status
│   ├── auth/                    token storage, AuthInterceptor, AuthRepository, AuthController,
│   │                            language / consent / register / login / forgot / reset screens
│   ├── library/                 LibraryRepository, Explore, community list/detail, topics, fact cards, search
│   ├── stories/                 StoriesRepository, story library (featured, continue reading, favourites,
│   │                            collections, search), story details, full-screen reader with language picker
│   ├── narration/               NarrationPlayer interface + just_audio implementation (cached audio)
│   ├── profiles/                ProfilesRepository, profiles + active-child controllers,
│   │                            "Who's reading?", profile form, avatar picker
│   └── child_home/              child dashboard (placeholder until stories arrive)
│   (each feature: data/ · domain/ · application/ · presentation/)
└── l10n/                        app_en.arb, app_am.arb, app_om.arb (+ generated code)
```

## Cultural content principles (apply to every phase)

- Ethiopia has many cultural communities. The data model must not tie a community to exactly one administrative region. Communities and regions will have a many-to-many relationship.
- Facts must have references.
- Fictional characters are clearly separated from historical people.
- AI-assisted content stays unpublished until authorized human reviewers (cultural and language reviewers) approve it.
