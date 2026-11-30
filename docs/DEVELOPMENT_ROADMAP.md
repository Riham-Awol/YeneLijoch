# Little Ethiopia — Development Roadmap

> **Note:** This roadmap was reconstructed from the phase instructions supplied so far (Phases 1 and 2) and the PRD goals.
> Phases 3+ are a **proposed** sequence. Replace them with the approved technical roadmap if it differs.

Each phase is finished only when:

- it is implemented end to end, with real APIs and no placeholder buttons;
- it is tested;
- it is documented;
- it is approved by the product owner.

The next phase does not start until then.

| # | Phase | Status |
|---|---|---|
| 1 | Project foundation: monorepo, Flutter, React admin, Express + Prisma + MySQL, health check, docs, CI | ✅ Implemented — awaiting approval |
| 2 | Authentication, onboarding and child profiles | ⏳ Not started |
| 3 | *(proposed)* Cultural content model: communities, regions (many-to-many), topics, languages, references | — |
| 4 | *(proposed)* Admin story authoring and the multi-step review workflow (cultural and language review, publish) | — |
| 5 | *(proposed)* Mobile story library and interactive, swipeable story reader in en/am/om | — |
| 6 | *(proposed)* Media pipeline: Cloudinary uploads, image/audio variants, CDN delivery | — |
| 7 | *(proposed)* Offline mode: SQLite cache, downloads, sync | — |
| 8 | *(proposed)* Narration and audio: per-language narration, read-along highlighting | — |
| 9 | *(proposed)* Learning activities: quizzes, word games, progress and achievements per child | — |
| 10 | *(proposed)* AI-assisted writing and illustration, with mandatory human review before publishing | — |
| 11 | *(proposed)* Accessibility, performance, security review, parental controls | — |
| 12 | *(proposed)* Production deployment (Render, Vercel), Play Store release, monitoring | — |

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

## Open items (tracked across phases)

- **Language review:** Amharic (`mobile/lib/l10n/app_am.arb`) and Afaan Oromoo (`app_om.arb`) UI strings were drafted by the development team. A Language Reviewer must approve them before release.
- **Production API URL:** set the Render URL in `mobile/env/production.json` once the service exists.
- **Android release signing:** release builds are still signed with the debug key. A real upload keystore must be configured before the Play Store release in Phase 12.
