# Little Ethiopia REST API (v1)

| | |
|---|---|
| **Base URL** | `http://localhost:4000/api/v1` locally; the Render URL in production |
| **Body format** | JSON. Request bodies are limited to 100 kB. |
| **Validation errors** | Invalid input returns **422** with per-field `details`. |
| **Request IDs** | Every response has an `X-Request-Id` header. |

All errors use the same shape:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Some fields are invalid", "details": [{ "field": "email", "message": "Enter a valid email address" }], "requestId": "…" } }
```

## Authentication model

| | Parents (mobile app) | Staff (admin dashboard) |
|---|---|---|
| Sign-in | `POST /auth/login` | `POST /admin/auth/login` |
| Access token | JWT, 15 min, `Authorization: Bearer …`, audience `little-ethiopia-mobile` | JWT, 15 min, signed with a **different secret**, audience `little-ethiopia-admin` |
| Refresh token | Opaque random token in the JSON body. The app keeps it in Android Keystore / iOS Keychain. 30-day session. | **httpOnly cookie** `le_admin_rt`, path `/api/v1/admin/auth`. Never visible to JavaScript. 12-hour session. |
| Rotation | Every refresh issues a new refresh token. Reusing an old one revokes the session. | Same |

- A parent token never works on staff routes, and a staff token never works on parent routes.
- Every authenticated request also checks that the session is still active. Logging out, resetting a password or disabling an account therefore takes effect immediately.

Token errors (`401`):

| Code | Meaning | What the client does |
|---|---|---|
| `UNAUTHORIZED` | No token, or the token is invalid | Go to sign-in |
| `TOKEN_EXPIRED` | The access token expired | Refresh, then retry |
| `SESSION_REVOKED` | The session was logged out, reset or rotated away | Go to sign-in |
| `INVALID_REFRESH_TOKEN` | The refresh token is unknown, expired or reused | Go to sign-in |

## Health

| Method | Path | Auth | Response |
|---|---|---|---|
| GET | `/health` | — | `200 {status:"ok", checks:{database:{status:"up", latencyMs}}}`, or `503` with `status:"degraded"` |

## Parent authentication: `/auth`

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| GET | `/auth/consent` | — | — | `{ consentVersion }`: the current privacy notice version |
| POST | `/auth/register` | — | `fullName, email, password, passwordConfirmation, acceptedPrivacyPolicy:true, consentVersion, preferredLanguage?(en\|am\|om)` | `201 { parent, tokens }` |
| POST | `/auth/login` | — | `email, password` | `{ parent, tokens }` |
| POST | `/auth/refresh` | — | `refreshToken` | `{ tokens }` (rotated) |
| POST | `/auth/logout` | Bearer **or** `refreshToken` in body | `refreshToken?` | `204` |
| POST | `/auth/logout-all` | Bearer | — | `204`: signs out every device |
| GET | `/auth/me` | Bearer | — | `{ parent }` |
| GET | `/auth/sessions` | Bearer | — | `{ sessions: [{ id, userAgent, createdAt, lastUsedAt, expiresAt, current }] }` |
| DELETE | `/auth/sessions/:id` | Bearer | — | `204`: signs out that device (own sessions only) |
| POST | `/auth/forgot-password` | — | `email` | `202`, always the same response whether or not the account exists |
| POST | `/auth/reset-password` | — | `email, code, password, passwordConfirmation` | `200`. All sessions are revoked. |

`tokens` has this shape:

```json
{ "accessToken": "…", "accessTokenExpiresIn": 900, "refreshToken": "…", "refreshTokenExpiresAt": "…", "tokenType": "Bearer" }
```

Rules enforced by the API:

- **Password:** 10–128 characters, with at least one letter and one number, and not the same as the email.
- **Email:** trimmed, lower-cased and unique.
- **Consent:** `acceptedPrivacyPolicy` must be `true`, and `consentVersion` must equal the server's `PRIVACY_CONSENT_VERSION`. Otherwise the API returns `422 CONSENT_OUTDATED`.
- **Reset code:**
  - 8 characters.
  - Valid for 30 minutes and single use.
  - Invalidated after 5 wrong attempts.
  - Requesting a new code invalidates older ones.
  - Stored only as an HMAC.

Other error codes:

| Code | Status |
|---|---|
| `EMAIL_TAKEN` | 409 |
| `INVALID_CREDENTIALS` | 401 (the same response for unknown email and wrong password) |
| `INVALID_RESET_CODE` | 400 |
| `RATE_LIMITED` | 429 |

## Child profiles: `/children` (parent Bearer token required)

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/children` | — | `{ children: [...] }`, the caller's own profiles only |
| POST | `/children` | `nickname, (age \| dateOfBirth), avatarKey, preferredLanguage?, narrationMode?` | `201 { child }` |
| GET | `/children/:id` | — | `{ child }` |
| PATCH | `/children/:id` | any of the create fields | `{ child }` |
| DELETE | `/children/:id` | — | `204` |
| POST | `/children/:id/activate` | — | `{ child }`. Becomes the active profile **for this device's session**. |
| GET | `/children/active` | — | `{ child \| null }` |
| DELETE | `/children/active` | — | `204` (back to profile selection) |
| GET | `/children/avatars` | — | `{ avatars: [{ key, label }] }` |

`child` has this shape:

```json
{ "id": "…", "nickname": "ሀና", "age": 6, "birthYear": 2020, "birthMonth": null, "avatarKey": "gelada", "preferredLanguage": "am", "narrationMode": "AUTO", "createdAt": "…", "updatedAt": "…" }
```

Rules enforced by the API:

- **Nickname:** 1–30 characters. Letters from any script (Latin, Ge'ez…), numbers, spaces, apostrophes and hyphens.
- **Age:** send either `age` (2–12) or `dateOfBirth` (`YYYY-MM-DD`), never both.
  - The API stores **only the birth year and month**, never the full date.
- **`avatarKey`:** one of the fixed avatar keys. Photo uploads are not accepted.
- **`narrationMode`:** `AUTO`, `ON_TAP` or `OFF`.
- **Limit:** at most `MAX_CHILD_PROFILES` (default 8) per parent. Going over returns `409 PROFILE_LIMIT_REACHED`.
- **Ownership:** another parent's profile always returns **404**, exactly as if it did not exist.

## Staff: `/admin`

| Method | Path | Auth / permission | Body | Response |
|---|---|---|---|---|
| POST | `/admin/auth/login` | — (5 attempts per 15 min) | `email, password` | `{ admin, accessToken, accessTokenExpiresIn }` and sets the `le_admin_rt` cookie |
| POST | `/admin/auth/refresh` | cookie and the `X-Requested-With: little-ethiopia-admin` header | — | same as login (cookie rotated) |
| POST | `/admin/auth/logout` | cookie and header | — | `204`, cookie cleared |
| GET | `/admin/auth/me` | staff Bearer | — | `{ admin }` with `role`, `roleLabel`, `permissions` |
| GET | `/admin/roles` | staff Bearer | — | every role and its permissions |
| GET | `/admin/users` | `admin_users:read` | — | `{ users }` |
| POST | `/admin/users` | `admin_users:manage` | `fullName, email, role, password` (12+ characters) | `201 { user }` |
| PATCH | `/admin/users/:id` | `admin_users:manage` | `role?, isActive?` | `{ user }` |

The API refuses some changes, with these errors:

| Change | Error |
|---|---|
| Changing your own role or status | `403` |
| Removing the last active Super Administrator | `409 LAST_SUPER_ADMIN` |

Disabling an account signs it out everywhere immediately.

## Cultural library: child-facing (`/library`, parent Bearer token)

Only **published** content is returned:

- **Community:** visible when it is not archived and its profile status is `PUBLISHED`.
- **Fact:** visible when it is `PUBLISHED`, its category is not archived, and its community (if any) is visible.

Every endpoint accepts these query parameters:

- `lang`: `en` (default), `am` or `om`.
  - Text falls back to English when a translation is missing.
  - Each item then reports `language` and `isFallback: true`.
- `age`: 2–12. Facts are filtered to `minAge ≤ age ≤ maxAge`.

| Method | Path | Query | Response |
|---|---|---|---|
| GET | `/library/explore` | `lang, age` | `{ communities, categories (with factCount, communityCount), regions }` |
| GET | `/library/communities` | `lang, q, regionId, categoryId, page, pageSize` | Page of community cards |
| GET | `/library/communities/:idOrSlug` | `lang, age` | `{ community (overview, greeting, regions → locations, categories with factCount), facts, related }` |
| GET | `/library/categories` | `lang, age` | `{ categories }` |
| GET | `/library/categories/:idOrSlug` | `lang, age, communityId` | `{ category, facts, communities }` |
| GET | `/library/facts` | `lang, age, q, communityId, categoryId, page, pageSize` | Page of fact cards |
| GET | `/library/search` | `lang, age, q` (required) | `{ communities, facts, categories }` |

Every card carries `isSample` (development sample content) and `isPlaceholder` (profile not yet written). Clients must label both.

## Cultural library: staff (`/admin/library`, staff Bearer token)

### Structural records (soft-archived)

| Resource | Path | Write permission | Filters (besides `q`, `page`, `pageSize`, `includeArchived`) |
|---|---|---|---|
| Regions | `/admin/library/regions` | `content:manage` | — |
| Locations | `/admin/library/locations` | `content:manage` | `regionId`, `kind` |
| Categories | `/admin/library/categories` | `content:manage` | — |
| Communities | `/admin/library/communities` | `content:manage` | `regionId`, `locationId`, `categoryId` |
| References | `/admin/library/sources` | `content:write` | `sourceType` |

Each resource supports `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `POST /:id/archive` and `POST /:id/restore`. Reading needs `content:read`.

**Multilingual input.** Translatable fields are sent per language:

```json
{ "slug": "oromia", "translations": { "en": { "name": "Oromia" }, "am": { "name": "ኦሮሚያ" }, "om": { "name": "Oromiyaa" } } }
```

- At least one language is required.
- On update, a language set to `null` is removed.
- If no `slug` is sent, it is created from the English (or first) name.

**Community places.** Communities take `locations: [{ regionId, locationId?, note? }]`, in display order, and `categoryIds: [...]`.

- A community can be linked to many regions.
- A location must belong to the region it is listed under.
- The same place cannot be listed twice.

### Editorial content (reviewed before publishing)

| Resource | Path | Body |
|---|---|---|
| Community profiles | `/admin/library/profiles` | `communityId` (create only), `isPlaceholder`, `translations.{lang}.{overview, greeting}`, `sources: [{ sourceId, citation? }]` |
| Cultural facts | `/admin/library/facts` | `communityId?`, `categoryId`, `minAge`, `maxAge`, `translations.{lang}.{title, body}`, `sources` |

Filters: `status`, `communityId`, `categoryId` (facts), `isPlaceholder` (profiles), `isSample` (facts) and `q`.

Workflow: `POST /:id/{submit|approve|reject|publish|unpublish|archive|restore}` with an optional `{ notes }`.

| Action | From → to | Permission | Rules |
|---|---|---|---|
| submit | DRAFT → IN_REVIEW | `content:write` | Needs text in at least one language. Facts need at least one reference, and so do profiles that are not placeholders (`422 CONTENT_INCOMPLETE`). |
| approve | IN_REVIEW → APPROVED | `reviews:cultural` | You cannot approve content you created or submitted (`403 SELF_REVIEW`). A Super Administrator may. |
| reject | IN_REVIEW/APPROVED → DRAFT | `reviews:cultural` | `notes` required |
| publish | APPROVED → PUBLISHED | `content:publish` | Content becomes visible to children |
| unpublish | PUBLISHED → APPROVED | `content:publish` | |
| archive | any → ARCHIVED | `content:publish` | |
| restore | ARCHIVED → DRAFT | `content:write` | |

Editing the content of an item that is in review, approved or published sends it back to **DRAFT**, so the change must be reviewed again.

## Media (`/admin/media`, staff)

| Method | Path | Notes |
|---|---|---|
| POST | `/admin/media` | `multipart/form-data` with `file` and `purpose`. `purpose` is one of `STORY_COVER`, `SLIDE_ILLUSTRATION`, `CHARACTER_REFERENCE`, `NARRATION`, `VOCABULARY`, `ACTIVITY`, `GENERAL`. Needs a write permission. |
| GET | `/admin/media` | `purpose`, `kind`, `page`, `pageSize` |
| GET | `/admin/media/:id` | — |
| POST | `/admin/media/:id/archive` | — |

**How uploads are checked and stored:**

- **File type** is detected from the file's bytes, not its name.
  - Images: PNG, JPEG, WebP, AVIF.
  - Audio: MP3, M4A, OGG, WAV, WebM.
  - Anything else returns `422 INVALID_MEDIA`.
- **Images:**
  - Must be at least 200×200 px and at most 15 MB.
  - Rotated upright and stripped of metadata.
  - Stored as WebP, plus 480, 960 and 1600 px variants. Images are never upscaled.
- **Audio:** stored as uploaded, and its duration is read.
- **Response:** `{ asset: { id, kind, url, width, height, durationMs, variants: { "480": { url, width, height } … } } }`.

## Stories: editor (`/admin/stories`, staff)

| Step | Method | Path | Body |
|---|---|---|---|
| — | GET | `/admin/stories` | Filters: `q`, `status`, `communityId`, `categoryId`, `isFeatured`, plus paging |
| — | GET | `/admin/stories/:id` | Full story: info, characters, slides, dialogue and `checklist` |
| 1 | POST | `/admin/stories` | `translations.{lang}.{title, description, learningObjectives}`, `kind` (FICTION/FOLKTALE/NONFICTION), `originalLanguage`, `coverAssetId`, `minAge`, `maxAge`, `communityIds`, `categoryIds` |
| 1 | PATCH | `/admin/stories/:id` | Same fields, partial. `isFeatured` needs `stories:publish`. |
| 2 | POST | `/admin/stories/:id/characters` | `translations.{lang}.{name, description, clothingDescription}`, `isFictional`, `referenceAssetId`, `visualNotes`, `sortOrder` |
| 2 | PATCH / DELETE | `/admin/stories/:id/characters/:characterId` | A character who still speaks on a slide cannot be deleted (`409`). |
| 3 | POST | `/admin/stories/:id/slides` | `position?` (insert there), `illustrationAssetId`, `factId`, `translations.{lang}.text`, `dialogue: [{ characterId, translations.{lang}.line }]` |
| 3 | PATCH | `/admin/stories/:id/slides/:slideId` | Any slide field. Sending only `illustrationAssetId` replaces the picture and leaves the text alone. |
| 3 | DELETE | `/admin/stories/:id/slides/:slideId` | Later slides move up one position |
| 3 | PUT | `/admin/stories/:id/slides/order` | `{ slideIds: [...] }`: every slide exactly once |
| 4 | GET | `/admin/stories/:id/checklist` | `{ complete, problems: [{ code, message, slideId? }] }` |
| 4 | POST | `/admin/stories/:id/{submit,approve,reject,publish,unpublish,archive,restore}` | Same workflow as library content. Uses `stories:write` and `stories:publish`. |

**IDs and order.**

- Story, slide, character and dialogue IDs never change.
- Every slide has an explicit `position` from 1 to N, unique within its story.

**The checklist blocks submitting until all of the following are true:**

- the story has a title and description in its original language;
- it has a cover, at least one category and a valid age range;
- it has at least 3 slides;
- every slide has an illustration and text;
- every dialogue line has text;
- every character has a name;
- any attached facts are published.

**Re-review.** A change to the story itself, or to its original-language text, puts a story that is in review, approved or published back to `DRAFT`. Text changes in another language only send **that language version** back to `DRAFT`; the published story stays live in its other approved languages.

### Language versions and narration (Phase 5)

Every story has one version per language (`en`, `am`, `om`). Each version has its own review status: `DRAFT → IN_REVIEW → APPROVED`, or `REJECTED`.

| Method | Path | Body | Permission |
|---|---|---|---|
| GET | `/admin/stories/:id/languages` | — | `stories:read` |
| GET | `/admin/stories/reviewers/language` | — | `stories:read`. Returns active Language Reviewers. |
| POST | `/admin/stories/:id/languages/:lang/assign` | `{ reviewerId \| null }` | `stories:publish` |
| POST | `/admin/stories/:id/languages/:lang/submit` | — | `stories:write`. `422 CONTENT_INCOMPLETE` if any title, slide or dialogue text is missing. |
| POST | `/admin/stories/:id/languages/:lang/approve` | `{ notes? }` | `reviews:language`. Not your own submission (`403 SELF_REVIEW`), and only the assigned reviewer when one is set. |
| POST | `/admin/stories/:id/languages/:lang/reject` | `{ notes }` (required) | `reviews:language` |
| PUT | `/admin/stories/:id/slides/:slideId/narrations/:lang` | `{ mediaAssetId, timings? }` | `stories:write`. The asset must be audio uploaded with purpose `NARRATION`. |
| DELETE | `/admin/stories/:id/slides/:slideId/narrations/:lang` | — | `stories:write` |

**The language report.** `GET /languages` and `story.languageReport` both return:

- `languages: [{ language, isOriginal, exists, status, assignedReviewerId, textComplete, missing: [...], narration: { narrated, total, complete }, complete }]`;
- `isFullyMultilingual`, which is true only when **every** language is approved, has all its text, and has narration on every slide.

**Timings** are optional: `[{ startMs, endMs, start, end }]`. They mean that characters `start` to `end` of the slide text in that language are spoken between `startMs` and `endMs`. They are checked against the text length and the audio duration, and must be in order. Without timings, the app never highlights words.

**Publishing** also requires the original-language version to be `APPROVED`.

Cultural facts follow the same idea: `POST /admin/library/facts/:id/languages/:lang/{approve,reject}` needs `reviews:language`. Children only see fact translations that are approved. Editing an `am` or `om` fact translation needs only a new language review. Editing the English text also needs a new cultural review.

## Stories: reading (parent Bearer token)

| Method | Path | Notes |
|---|---|---|
| GET | `/stories` | `lang`, `age`, `q`, `categoryId`, `communityId`, `featured`, paging. Returns published story cards. |
| GET | `/stories/home` | `{ featured, newest, collections: [{ type: category\|community, title, stories }] }` |
| GET | `/stories/:idOrSlug` | The whole story for the reader: characters, slides with responsive illustration URLs, dialogue and the fact pop-up. All text is in **one** language: the requested one if that version is **approved**, otherwise the original (`isFallback: true`). Also returns `availableLanguages`, `narrationLanguages`, `isFullyMultilingual`, and per slide `narration: { url, mimeType, durationMs, timings } \| null`. |
| GET | `/children/:childId/reading` | Continue-reading list |
| GET / PUT | `/children/:childId/reading/:storyId` | PUT `{ slideId, completed? }`. Completion only counts on the last slide. |
| GET | `/children/:childId/bookmarks` | The child's bookmarked (favourite) stories |
| PUT / DELETE | `/children/:childId/bookmarks/:storyId` | PUT `{ slideId? }` adds or moves the bookmark |

Reading state is only allowed for published stories and for the parent's own children. Anything else returns `404`.

### Roles and permissions

| Permission | Super Admin | Content Admin | Story Editor | Cultural Reviewer | Language Reviewer | Educator |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| `dashboard:view` | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| `admin_users:read` | ✔ | ✔ | | | | |
| `admin_users:manage` | ✔ | | | | | |
| `content:manage` | ✔ | ✔ | | | | |
| `content:read` | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| `content:write` | ✔ | ✔ | ✔ | | | |
| `content:publish` | ✔ | ✔ | | | | |
| `stories:read` | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| `stories:write` | ✔ | ✔ | ✔ | | | |
| `stories:publish` | ✔ | ✔ | | | | |
| `reviews:cultural` | ✔ | | | ✔ | | |
| `reviews:language` | ✔ | | | | ✔ | |
| `education:manage` | ✔ | | | | | ✔ |
| `analytics:view` | ✔ | ✔ | | | | |

- Permissions are defined in `backend/src/modules/admin/permissions.js`.
- The role is read from the database on every request, so a role change applies immediately.
- `content:*` and `reviews:cultural` guard the cultural library (Phase 3).
- `stories:*`, `reviews:language` and `education:*` guard later phases.
