# Development setup (Windows)

This guide uses **Windows 10/11 with PowerShell**. Commands for macOS and Linux are the same, except where noted.

## 1. Install the tools

| Tool | Version | Get it |
|---|---|---|
| Git | latest | https://git-scm.com/download/win |
| Node.js | 22 LTS (20+ works) | https://nodejs.org (LTS installer; includes npm) |
| MySQL | 8.0 or 8.4 | **MySQL Installer for Windows** (https://dev.mysql.com/downloads/installer/), choosing "Server only" plus MySQL Shell. Or use Docker Desktop (see 2b). |
| Flutter SDK | 3.50.x stable | https://docs.flutter.dev/get-started/install/windows. Extract to e.g. `C:\src\flutter` and add `C:\src\flutter\bin` to PATH. |
| Android Studio | latest | https://developer.android.com/studio. Install it, then add an Android 14+ emulator in Device Manager. |
| JDK | 17 | Bundled with Android Studio (Flutter finds it automatically). |

Check the installation in a **new** PowerShell window:

```powershell
git --version
node --version
npm --version
mysql --version
flutter --version
flutter doctor
```

If `flutter doctor` complains about licenses:

```powershell
flutter doctor --android-licenses
```

## 2. Create the database

### 2a. MySQL installed directly (recommended)

1. Open `database\create-database.sql`.
2. Replace `CHANGE_ME_STRONG_PASSWORD` with a strong password.
3. Run the script as root. If `mysql` is not on your PATH, use the full path, e.g. `& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"`.

```powershell
cd C:\path\to\YeneLijoch
Get-Content database\create-database.sql | mysql -u root -p
```

This creates:

- the `little_ethiopia` database, for development;
- the `little_ethiopia_test` database, which automated tests may wipe;
- a `little_ethiopia` user.

### 2b. Or: MySQL in Docker Desktop

```powershell
cd database
Copy-Item .env.example .env
notepad .env
docker compose up -d
```

In `notepad .env`, choose your passwords. With Docker, the database host is `127.0.0.1:3306` and the user is `little_ethiopia`, with the password from `database\.env`.

## 3. Backend API (`backend/`)

```powershell
cd backend
npm install
Copy-Item .env.example .env
Copy-Item .env.test.example .env.test
notepad .env
notepad .env.test
```

In both files, put your MySQL password into `DATABASE_URL`:

- `.env` points to `little_ethiopia`.
- `.env.test` points to `little_ethiopia_test`. Tests refuse to run against a database whose name does not end in `_test`.

```text
DATABASE_URL="mysql://little_ethiopia:YOUR_PASSWORD@localhost:3306/little_ethiopia"
```

If your password contains `@`, `:`, `/` or `#`, URL-encode it. For example, `@` becomes `%40`.

Apply the migrations, seed, and start the server:

```powershell
npx prisma migrate deploy
npm run db:seed
npm run dev
```

You should see `Connected to MySQL` and `Little Ethiopia API listening on http://localhost:4000`.

Check it from a second PowerShell window:

```powershell
Invoke-RestMethod http://localhost:4000/api/v1/health | ConvertTo-Json -Depth 5
```

Expected result: `"status": "ok"` and `"database": { "status": "up" }`.

Other useful commands:

```powershell
npm test
npm run lint
npm run db:migrate -- --name describe_change
npm run db:studio
```

- `npm test` runs the automated tests against `little_ethiopia_test`.
- `npm run db:migrate -- --name describe_change` creates a new migration after you edit `prisma\schema.prisma`.
- `npm run db:studio` opens Prisma Studio, a browser UI for viewing data.

## 4. Admin dashboard (`admin/`)

```powershell
cd admin
npm install
npm run dev
```

Open http://localhost:5173. The dashboard shows the live API and MySQL status.

`.env.development` already points to `http://localhost:4000/api/v1`. To use another API, create `.env.development.local` with `VITE_API_BASE_URL=...`.

Other useful commands:

```powershell
npm test
npm run lint
npm run build
```

`npm run build` writes the production build to `dist\`.

## 5. Mobile app (`mobile/`)

Start an Android emulator first: Android Studio → Device Manager → ▶. Then:

```powershell
cd mobile
flutter pub get
flutter run --dart-define-from-file=env/development.json
```

`env/development.json` uses `http://10.0.2.2:4000/api/v1`. On the Android emulator, `10.0.2.2` means "the Windows PC", so the backend from step 3 must be running.

On a **physical Android phone** connected by USB with USB debugging on:

```powershell
adb reverse tcp:4000 tcp:4000
flutter run --dart-define-from-file=env/device.json
```

Other useful commands:

```powershell
flutter test
flutter analyze
flutter build apk --debug --dart-define-from-file=env/development.json
flutter build apk --release --dart-define-from-file=env/production.json
```

- The debug build is written to `build\app\outputs\flutter-apk\app-debug.apk`.
- For the release build, first set the real API URL in `env\production.json` and configure signing.

The welcome screen shows a **Connected** pill when the app can reach the API.

## 6. Running everything together

Open three PowerShell windows:

```powershell
cd backend; npm run dev
```

```powershell
cd admin; npm run dev
```

```powershell
cd mobile; flutter run --dart-define-from-file=env/development.json
```

## Environment variables

### `backend/.env`

| Variable | Required | Example | Notes |
|---|---|---|---|
| `NODE_ENV` | no | `development` | `development`, `test` or `production` |
| `PORT` | no | `4000` | |
| `DATABASE_URL` | **yes** | `mysql://user:pass@localhost:3306/little_ethiopia` | Must start with `mysql://` |
| `CORS_ORIGINS` | no | `http://localhost:5173` | Comma-separated browser origins (admin URL) |
| `TRUST_PROXY` | no | `false` | `true` on Render |
| `LOG_LEVEL` | no | `info` | |

### `admin/.env.*`

| Variable | Example |
|---|---|
| `VITE_API_BASE_URL` | `http://localhost:4000/api/v1` |

### `mobile/env/*.json`

| Key | Example |
|---|---|
| `APP_ENV` | `development` or `production` |
| `API_BASE_URL` | `http://10.0.2.2:4000/api/v1` |

**Never commit `.env` files.** They are git-ignored. Commit only the `.env.example` files.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Invalid environment configuration: DATABASE_URL` | Create `backend\.env` from `.env.example`. |
| Health shows `"database": "down"` | Is MySQL running? In `services.msc`, look for MySQL80. Check the user, password and database in `DATABASE_URL`. |
| `P3014 Prisma Migrate could not create the shadow database` | Run the `GRANT CREATE, ALTER, DROP, REFERENCES ON *.*` line from `database\create-database.sql`. |
| Admin shows "Cannot reach the Little Ethiopia API" | Start the backend. Make sure `CORS_ORIGINS` contains `http://localhost:5173`. |
| Mobile shows the offline message | Use `env/development.json` on the emulator, or run `adb reverse tcp:4000 tcp:4000` with `env/device.json` on a phone. |
| PowerShell blocks `npm` scripts (`running scripts is disabled`) | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
