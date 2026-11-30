# Little Ethiopia — Mobile app

Flutter 3.50 · Dart 3.14 · Riverpod 3 · go_router · Dio · Android first (iOS later)

```powershell
flutter pub get
flutter run --dart-define-from-file=env/development.json
flutter test
flutter analyze
```

- `flutter run` uses the Android emulator and talks to the API on your PC.
- On a physical phone, run `adb reverse tcp:4000 tcp:4000` and use `env/device.json`.

| Env file | API URL |
|---|---|
| `env/development.json` | `http://10.0.2.2:4000/api/v1` (Android emulator → host PC) |
| `env/device.json` | `http://localhost:4000/api/v1` (USB phone with `adb reverse`) |
| `env/production.json` | Render HTTPS URL (set before release) |

- Debug builds allow `http://`. Release builds are HTTPS-only.
- Translations are in `lib/l10n/app_{en,am,om}.arb`. They are regenerated automatically on build, or manually with `flutter gen-l10n`.
- Fonts are bundled in `assets/fonts/` (see `FONTS.md`).
- The `web/` target exists only for quick UI previews during development. Android is the product platform.

See [../docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md) for the folder structure.
