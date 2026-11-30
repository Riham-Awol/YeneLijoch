# Security and child privacy

## Passwords

- Passwords are hashed with **argon2id**: 19 MiB memory, 2 iterations (OWASP baseline). Plain-text passwords are never stored or logged.
- **Parents:** at least 10 characters, letters and numbers.
- **Staff:** at least 12 characters.
- Login returns the same error for an unknown email and a wrong password. An unknown email still runs a dummy hash check, so the response time does not reveal whether an account exists.

## Tokens and sessions

- **Access tokens:**
  - Short-lived: 15 minutes.
  - Signed with HS256.
  - Parents and staff use separate secrets and audiences.
- **Refresh tokens:**
  - 256-bit random values.
  - Stored only as HMAC-SHA256 hashes, keyed by `TOKEN_HASH_SECRET`.
  - Rotated on every use.
  - Presenting a rotated (old) token revokes the whole session. This detects stolen tokens.
- **Session checks:** every authenticated request checks that its session is still active. Logout, logout-all, revoking a device, password reset and disabling a staff account therefore take effect immediately.
- **Mobile token storage:** tokens live in `flutter_secure_storage`, which uses Android Keystore and iOS Keychain. They are never kept in SharedPreferences.
- **Admin token storage:**
  - The access token is held in memory only.
  - The refresh token is an `httpOnly` cookie scoped to `/api/v1/admin/auth`.
  - Cookie-based endpoints also require the `X-Requested-With: little-ethiopia-admin` header. Browsers only send that header cross-origin after a CORS preflight, and only allow-listed origins pass it. This protects against CSRF.

## Rate limiting (per IP, or per IP + email)

| Endpoint | Limit |
|---|---|
| Parent login | 10 / 15 min per IP + email |
| Staff login | 5 / 15 min per IP + email |
| Registration | 20 / hour per IP |
| Forgot password | 5 / hour per IP + email |
| Reset password | 10 / 15 min per IP + email |
| Refresh | 120 / 15 min per IP |

The limiter uses an in-memory store, which suits a single Render instance. Move it to a shared store, such as Redis, before scaling to more than one instance.

## Authorization

- Every `/children` route requires a parent token and filters by `parentId`.
- Another parent's profile returns **404**, so profile IDs cannot be probed.
- Staff routes use `requireAdmin` + `requirePermission(...)`.
- Staff roles are loaded from the database on every request.
- The dashboard hides what a role cannot use. The **API is the authority**: hiding in the UI is not security.

## Children's data (data minimisation)

| Collected | Not collected |
|---|---|
| Nickname (encouraged instead of the legal name) | Full legal name |
| Birth year (+ month if a date was entered) | Full date of birth (the day is discarded) |
| Avatar from a fixed list | Photos, voice recordings |
| Story language, narration preference | Location, school, contacts |

- Children never have their own login. The parent account owns every profile.
- Deleting a profile removes it permanently.
- Parents give consent on a dedicated screen. The accepted `consentVersion` and the time are stored on the parent account.
- When the privacy notice changes, raising `PRIVACY_CONSENT_VERSION` makes new sign-ups review the notice again.

## Super Administrator provisioning

- There is **no default admin account or password** anywhere in the code, seed or docs.
- The first Super Administrator is created from the command line on the server:

```powershell
cd backend
npm run admin:create -- --email you@example.org --name "Your Name"
```

- The password is typed twice at a hidden prompt (12+ characters).
- Only for a non-interactive shell, set `ADMIN_PASSWORD` for that single command.
- The script refuses to create a second Super Administrator unless you pass `--allow-additional-super-admin`. After the first one, create staff in the dashboard's **Team** page.
- The API also refuses to demote or disable the last active Super Administrator.

## Secrets

- All secrets come from environment variables. Startup fails if the following are missing or weak (under 32 characters):
  - `JWT_ACCESS_SECRET`
  - `JWT_ADMIN_ACCESS_SECRET` (must differ from the first)
  - `TOKEN_HASH_SECRET`
- Generate them with `npm run secrets:generate`.
- Production refuses to start without SMTP settings, because password reset depends on email.
- Logs redact `Authorization` headers, cookies, passwords, tokens and codes.

## Production checklist (Render + Vercel)

- [ ] `NODE_ENV=production` and `TRUST_PROXY=true` on Render.
- [ ] Set `CORS_ORIGINS` to the exact admin URL(s).
- [ ] Fresh secrets per environment. Never reuse development secrets.
- [ ] **Recommended:** serve the admin and the API on the same site, e.g. `admin.example.org` and `api.example.org`, and keep `ADMIN_COOKIE_SAMESITE=strict`.
  - If the admin stays on `*.vercel.app` and the API on `*.onrender.com`, use `ADMIN_COOKIE_SAMESITE=none` + `ADMIN_COOKIE_SECURE=true`.
  - Some browsers, such as Safari, block cross-site cookies, which breaks staying signed in.
- [ ] SMTP configured (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`).
- [ ] Run `npm run admin:create` once from the Render shell.
- [ ] Real HTTPS API URL in `mobile/env/production.json`. Release builds are HTTPS-only.
