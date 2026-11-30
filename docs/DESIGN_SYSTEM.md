# Little Ethiopia — Design System

This design system is shared by the mobile app and the admin dashboard.

- **Mobile tokens:** `mobile/lib/core/theme/` (`app_colors.dart`, `app_spacing.dart`, `app_theme.dart`).
- **Admin tokens:** `admin/src/index.css` (`@theme`).

Keep the two in sync.

## Personality

The design should feel warm, safe and celebratory, like a beautifully illustrated storybook. It should be premium without feeling busy. The motifs are:

- **Meskel daisy (Adey Abeba) sun:** the emblem.
- **Tibeb woven borders:** decorative ribbons.
- **Highland greens and warm golds.**

The visual style for stories is high-quality 3D-animated storybook illustration. Those assets arrive with the content and media phases, and Phase 1 deliberately contains no stock or placeholder "3D" art.

## Colour

| Token | Hex | Use |
|---|---|---|
| `brand` | `#1F8A5B` | Primary actions, selected states (highland green) |
| `brandDark` | `#125638` | Text on light green, pressed states |
| `brandSoft` | `#E9F6EF` | Success backgrounds, icon tiles |
| `sun` | `#F2B705` | Accent / secondary actions, stars, celebration |
| `berbere` | `#D64533` | Warm red accent, destructive actions |
| `sky` | `#3A86FF` | Informational accents |
| `cream` | `#FFF8EC` | App background |
| `ink` | `#2B1D14` | Body text (AAA contrast on cream) |
| `inkMuted` | `#6B5A4C` | Secondary text (AA on cream and white) |
| `line` | `#EFE3CF` | Borders, dividers |
| `error` | `#C0392B` | Error text and borders |

Contrast rules:

- Text must meet WCAG AA: 4.5:1 for body text and 3:1 for text 18pt and larger.
- White text is used only on `brand`, `brandDark` and `berbere`.
- On `sun`, always use `ink`.

## Typography

| Script | Font | Notes |
|---|---|---|
| Latin (English, Afaan Oromoo/Qubee) | **Nunito** (400/600/700/800) | Rounded, very legible for early readers. Covers the apostrophe (hudhaa) and double vowels used in Afaan Oromoo. |
| Ge'ez (Amharic) | **Noto Sans Ethiopic** (400/600/700) | Set as the theme-wide `fontFamilyFallback`, so mixed-script text renders correctly. |

Both fonts are bundled in `mobile/assets/fonts/` under the SIL Open Font License.

Mobile type scale (logical pixels):

| Style | Size / weight | Use |
|---|---|---|
| displayMedium | 36 / 800 | App title on the welcome screen |
| headlineMedium | 26 / 800 | Screen titles |
| titleLarge | 20 / 700 | App bar, card titles |
| bodyLarge | 18 / 500, line height 1.4 | Story and body text (children) |
| bodyMedium | 16 / 500 | Parent-facing body text |
| labelLarge | 18 / 800 | Buttons |

Writing rules:

- Never go below 14 px.
- Ethiopic glyphs are taller and denser than Latin ones, so keep line height at 1.4 or more for Amharic body text.

## Spacing and shape

- **Spacing:** use the 4-point scale — 4, 8, 16, 24, 32, 48.
- **Corner radius:**
  - 12 for small items.
  - 20 for inputs.
  - 28 for buttons and cards (rounded, friendly).
- **Touch targets:**
  - At least **56 dp** for anything a child taps. This is larger than Material's 48 dp minimum.
  - At least 48 dp for parent-only controls.

## Components

These components exist today. Use them instead of creating new variants.

| Component | Mobile | Admin |
|---|---|---|
| Primary / secondary / accent button | `AppButton(variant:)` | `<Button variant="primary\|secondary\|danger\|ghost">` |
| Page container with tibeb ribbon | `AppPage` | `AppLayout` (sidebar has the ribbon) |
| Emblem | `BrandLogo` | `Logo` |
| Language selector | `LanguagePicker` (chips in native script) | — |
| Status pill | `ApiStatusChip` | `StatusBadge` |
| Card | `Card` (theme: radius 28, 2 px `line` border) | `Card` |
| Page heading | — | `PageHeader` |

## Motion

- Use short, soft transitions: 150–300 ms, ease-out. Android pages use the fade-forwards transition.
- Respect the platform "reduce motion" setting for decorative animation.
- Celebrations (stars, confetti) are short and never block navigation.

## Accessibility

- Every interactive element has a semantic label. Icon-only buttons need a tooltip or `Semantics` label.
- Never use colour as the only signal. Status pills always pair an icon with text.
- Layouts must survive 200% text scaling. Screens scroll, and content is limited to a readable width of 520 dp on tablets.
- Language names are always shown in their own script: English, አማርኛ, Afaan Oromoo.

## Language and tone

- **Children:** short sentences, warm and encouraging. Never shame a wrong answer.
- **Parents:** clear and respectful. Explain why data is needed.
- **Review:** Amharic and Afaan Oromoo UI strings must be reviewed by a Language Reviewer before release. Strings that have not been reviewed yet are listed in `docs/DEVELOPMENT_ROADMAP.md` under "Open items".
