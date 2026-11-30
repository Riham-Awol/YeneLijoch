import 'package:material_ui/material_ui.dart';

/// Icon keys set in the admin dashboard (admin/src/library/constants.js).
const _icons = <String, IconData>{
  'introduction': Icons.waving_hand_rounded,
  'history': Icons.account_balance_rounded,
  'language': Icons.translate_rounded,
  'clothing': Icons.checkroom_rounded,
  'food': Icons.restaurant_rounded,
  'music': Icons.music_note_rounded,
  'dance': Icons.directions_run_rounded,
  'festival': Icons.celebration_rounded,
  'family': Icons.family_restroom_rounded,
  'home': Icons.cottage_rounded,
  'skills': Icons.handyman_rounded,
  'crafts': Icons.palette_rounded,
  'landmark': Icons.landscape_rounded,
  'values': Icons.volunteer_activism_rounded,
};

IconData categoryIcon(String key) => _icons[key] ?? Icons.auto_awesome_rounded;

Color hexColor(String hex) {
  final v = int.tryParse(hex.replaceFirst('#', ''), radix: 16);
  return v == null ? const Color(0xFF1F8A5B) : Color(0xFF000000 | v);
}
