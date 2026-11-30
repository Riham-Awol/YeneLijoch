import 'package:material_ui/material_ui.dart';

import '../../domain/avatars.dart';

class AvatarCircle extends StatelessWidget {
  const AvatarCircle({
    super.key,
    required this.avatarKey,
    this.size = 96,
    this.selected = false,
  });
  final String avatarKey;
  final double size;
  final bool selected;

  @override
  Widget build(BuildContext context) {
    final a = avatarFor(avatarKey);
    return Semantics(
      label: a.label,
      image: true,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        width: size,
        height: size,
        decoration: BoxDecoration(
          color: a.color,
          shape: BoxShape.circle,
          border: Border.all(
            color: selected ? const Color(0xFF1F8A5B) : Colors.white,
            width: selected ? 5 : 3,
          ),
          boxShadow: const [
            BoxShadow(
              color: Color(0x1A2B1D14),
              blurRadius: 12,
              offset: Offset(0, 4),
            ),
          ],
        ),
        alignment: Alignment.center,
        child: ExcludeSemantics(
          child: Text(a.emoji, style: TextStyle(fontSize: size * 0.48)),
        ),
      ),
    );
  }
}
