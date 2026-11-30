# Little Ethiopia — Development Roadmap

> **Note:** Phases 1–6 follow the product owner's phase instructions. Phases 7+ are a **proposed** sequence. Replace them with the approved technical roadmap if it differs.

Each phase is finished only when:

- it is implemented end to end, with real APIs and no placeholder buttons;
- it is tested;
- it is documented;
- it is approved by the product owner.

The next phase does not start until then.

| # | Phase | Status |
|---|---|---|
| 1 | Project foundation: monorepo, Flutter, React admin, Express + Prisma + MySQL, health check, docs, CI | ✅ Complete (CI green, incl. Android APK) |
| 2 | Authentication, onboarding and child profiles | ✅ Complete |
| 3 | Ethiopian cultural library: regions, locations, communities, categories, profiles, facts, references | ✅ Complete |
| 4 | Storytelling engine and mobile story reader | ✅ Implemented |
| 5 | Multilingual content and audio narration | ⏳ Next |
| 6 | Educational activities and games | — |
| 7 | *(proposed)* Offline mode: SQLite cache, downloads, sync | — |
| 8 | *(proposed)* AI-assisted writing and illustration, with mandatory human review | — |
| 9 | *(proposed)* Accessibility, performance, security review, parental controls | — |
| 10 | *(proposed)* Production deployment (Render, Vercel), Play Store release, monitoring | — |

## Phase 1 — Project foundation ✅

**Delivered**

- Monorepo layout: `mobile/`, `admin/`, `backend/`, `database/`, `docs/`, `.github/`.
- The earlier HTML prototype was moved to `prototype/web-storybook/`, unchanged.
- Backend:
  - Express 5 with Helmet, CORS allow-list, pino request logging with request IDs, and centralized JSON errors.
  - Zod validation middleware and environment validation.
  - `/api/v1` versioning and `GET /api/v1/health` with a live MySQL check.
- Prisma 6 with MySQL:
  - initial migration (`app_settings` table only; no business schema yet);
  - idempotent seed;
  - migrate and seed scripts.
- Admin dashboard: React + Vite, React Router, Tailwind CSS v4, Axios, React Query, React Hook Form, Zod, lucide icons.
  - Responsive layout with sidebar, header and main area.
  - Dashboard showing live API and database status.
  - 404 page.
- Mobile app:
  - Flutter Android project (iOS project kept for later) with a feature-based folder structure.
  - Theme and design tokens, with bundled Nunito and Noto Sans Ethiopic fonts.
  - en/am/om localization, including the Afaan Oromoo fallback for Flutter's own widget strings.
  - go_router and Riverpod.
  - Dio API client with development, device and production environment files.
  - Welcome screen with a language picker and live API status.
  - Reusable buttons and page layout.
- Documentation: architecture, Windows setup, design system, this roadmap.
- CI (GitHub Actions):
  - backend lint and tests against a MySQL service;
  - admin lint, tests and build;
  - Flutter analyze, tests and Android debug APK.

## Phase 2 — Authentication, onboarding and child profiles ✅

**Delivered**

- **Backend:**
  - Parent register, login, logout, logout-all and refresh with rotation and reuse detection.
  - Session list and revoke.
  - Forgot/reset password with an emailed 8-character code.
  - argon2id password hashing.
  - Rate limiting.
  - Separate staff auth, using an httpOnly rotating cookie and a different JWT secret and audience.
  - Six roles mapped to permissions.
  - Staff list, create and update, with last-Super-Admin protection.
  - Super Administrator provisioning CLI with no default password.
  - Child profile CRUD with ownership checks, data minimisation (birth year/month only), and per-device active profile.
  - Migration `auth_profiles_admin`.
- **Mobile screens:**
  - welcome, language selection, parent consent (version from the API);
  - registration, login, forgot password, reset password;
  - "Who's reading?" profile selection with edit mode;
  - create/edit/delete profile, avatar selection;
  - child dashboard placeholder.
- **Mobile infrastructure:** secure token storage, a refresh interceptor, auth-aware routing, offline-tolerant session restore, and 85 UI strings in en/am/om.
- **Admin:**
  - Separate staff login page.
  - Session restore on reload, protected routes, and permission-aware navigation.
  - Team page (list, create, change role, enable/disable), account menu and sign-out.
- **Docs:** [API.md](API.md), [SECURITY.md](SECURITY.md), plus updated architecture and setup.

## Phase 3 — Ethiopian cultural library ✅

**Delivered**

- **Prisma models and migrations:**
  - regions, geographic locations and cultural communities;
  - community ↔ region/location links (many, ordered) and community ↔ category links;
  - the 14 categories;
  - community profiles and cultural facts, under the editorial workflow;
  - references with citations.
  - All text is in en/am/om translation tables.
- **Shared workflow:** draft → in review → approved → published (+ archive/restore), with permission checks, a self-review guard, required rejection notes, and re-review after edits.
- **Admin API:** CRUD, archive/restore, search, filters and pagination for all seven resources.
- **Child API:** only published content, language fallback, age filtering, search, related communities.
- **Seed:**
  - 14 categories, 7 regions, 7 locations, and 5 communities (Oromo, Amhara, Tigrayan, Somali, Sidama).
  - Each community has a labelled **placeholder** profile.
  - 8 labelled **sample** facts, each citing a UNESCO or Britannica reference. They are published only outside production.
  - 4 facts stay in DRAFT because they still need a reference.
- **Admin dashboard:**
  - A "Cultural library" section with seven list and edit pages.
  - Reusable data table, URL-backed search, filters and pagination, three-language tabs, and a workflow panel.
- **Mobile:**
  - Explore Ethiopia, community list (region chips, topic filter, search) and community detail (overview, places, topics, fact cards with sources, related communities).
  - Topic list and detail, and a search page.
  - Sample, placeholder and "not in your language" badges.
  - Layouts are safe for large text.
- **Docs:** [CONTENT_GUIDELINES.md](CONTENT_GUIDELINES.md), API reference and updated data model.

## Phase 4 — Storytelling engine and mobile story reader ✅

**Delivered**

- **Media pipeline:**
  - File types are checked by their actual bytes.
  - Images become WebP with 480/960/1600 px variants; audio duration is read.
  - Local and Cloudinary storage drivers, with request-relative URLs for local media.
- **Story models and migration:**
  - stories, translations, communities and categories;
  - characters (reference image, clothing, consistency notes, fictional or historical);
  - slides with explicit positions, illustrations, attached facts and dialogue;
  - bookmarks and reading progress per child.
- **Story editor API:**
  - basic information, characters;
  - add, insert, reorder and delete slides with stable IDs;
  - illustration replacement that keeps the slide text;
  - a completeness checklist, and the review/publish workflow;
  - automatic unique slugs.
- **Child API:**
  - published stories, library home with collections, search, and the reader payload in one language;
  - reading progress (resume and completion) and bookmarks, all ownership-checked.
- **Admin:** the 4-step story editor described above, with uploads, drag-and-drop or button reordering, a phone-frame live preview, a full-story preview, and checklist plus workflow.
- **Mobile:**
  - story library (featured carousel, continue reading, favourites, newest, collections, search) and story details (ages, communities, learning objectives, characters, favourite toggle);
  - full-screen reader: swipe and buttons, 3D page-turn animation, progress bar, dialogue bubbles, cultural fact pop-ups, pause/resume, bookmark, exit confirmation, saved position, resume and a "The End" page;
  - works in portrait and landscape, and precaches the next pages.
- **Seed:** 2 labelled sample stories (6 and 5 slides), illustrated with the original artwork from the earlier YeneLijoch prototype.
- **Acceptance:**
  - an admin created and published a 10-slide illustrated story through the dashboard (browser test);
  - the reader, bookmarks and resume are covered by widget tests and live-API contract tests.

## Open items (tracked across phases)

- **Illustration style:** the seeded artwork is flat vector art from the prototype, not the target 3D storybook style. Commissioned 3D illustrations should replace it through the editor's "Replace image". Characters and text stay unchanged.

- **Seeded cultural content is unreviewed.** All 5 community profiles are placeholders. The 8 sample facts and their references must be verified by Cultural and Language Reviewers before release. Production seeding never publishes them.

- **Privacy notice text:** the consent screen summarises data use, and the API records the accepted version. The full legal Privacy Notice must be written and reviewed by legal counsel before public release. The app does not link to a document yet.
- **Reset email language:** the password reset email is in English only. It should be localized (am/om) once the email copy is reviewed.
- **Avatar art:** avatars use emoji placeholders. The commissioned 3D avatar set and translated avatar names are planned for the media phase.
- **Rate-limit store:** the store is in memory, which is fine for one Render instance. Use Redis when scaling out.
- **Language review:** Amharic (`mobile/lib/l10n/app_am.arb`) and Afaan Oromoo (`app_om.arb`) UI strings were drafted by the development team. A Language Reviewer must approve them before release. That is now 85 strings per language.
- **Production API URL:** set the Render URL in `mobile/env/production.json` once the service exists.
- **Android release signing:** release builds are still signed with the debug key. A real upload keystore must be configured before the Play Store release in Phase 12.
