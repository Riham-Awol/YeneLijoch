import 'package:material_ui/material_ui.dart';

/// Must match backend/src/modules/children/avatars.js.
/// Placeholder emoji art until the commissioned 3D avatar set arrives with the media phase.
class AvatarDef {
  const AvatarDef(this.key, this.emoji, this.color, this.label);
  final String key;
  final String emoji;
  final Color color;

  /// Accessibility label (English until the avatar names are reviewed in Amharic and Afaan Oromoo).
  final String label;
}

const avatars = <AvatarDef>[
  AvatarDef('lion', '🦁', Color(0xFFFFE3A3), 'Lion'),
  AvatarDef('gelada', '🐒', Color(0xFFF7D4B5), 'Gelada monkey'),
  AvatarDef('walia', '🐐', Color(0xFFE8DCCB), 'Walia ibex'),
  AvatarDef('wolf', '🐺', Color(0xFFFFD0B8), 'Ethiopian wolf'),
  AvatarDef('crane', '🐦', Color(0xFFD8E9FF), 'Wattled crane'),
  AvatarDef('tortoise', '🐢', Color(0xFFD5F0DA), 'Tortoise'),
  AvatarDef('adey_abeba', '🌼', Color(0xFFFFF1B0), 'Adey Abeba flower'),
  AvatarDef('coffee', '☕', Color(0xFFEBD9C8), 'Coffee'),
  AvatarDef('kebero', '🥁', Color(0xFFFFD6D1), 'Kebero drum'),
  AvatarDef('mountain', '⛰️', Color(0xFFDCE8D5), 'Mountain'),
  AvatarDef('sun', '☀️', Color(0xFFFFEDB3), 'Sun'),
  AvatarDef('star', '⭐', Color(0xFFE6E0FF), 'Star'),
];

AvatarDef avatarFor(String key) =>
    avatars.firstWhere((a) => a.key == key, orElse: () => avatars.first);
