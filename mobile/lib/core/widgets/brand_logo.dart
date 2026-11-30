import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../theme/app_colors.dart';

/// The Little Ethiopia emblem: a Meskel daisy (Adey Abeba) sun.
class BrandLogo extends StatelessWidget {
  const BrandLogo({super.key, this.size = 120});
  final double size;

  @override
  Widget build(BuildContext context) => Semantics(
    label: 'Little Ethiopia',
    image: true,
    child: SizedBox.square(
      dimension: size,
      child: CustomPaint(painter: _EmblemPainter()),
    ),
  );
}

class _EmblemPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero);
    final r = size.shortestSide / 2;
    canvas.drawCircle(c, r, Paint()..color = AppColors.brand);
    final petal = Paint()..color = AppColors.sun;
    for (var i = 0; i < 12; i++) {
      canvas.save();
      canvas.translate(c.dx, c.dy);
      canvas.rotate(i * math.pi / 6);
      canvas.drawOval(
        Rect.fromCenter(
          center: Offset(0, -r * 0.52),
          width: r * 0.26,
          height: r * 0.5,
        ),
        petal,
      );
      canvas.restore();
    }
    canvas.drawCircle(c, r * 0.3, Paint()..color = AppColors.berbere);
    canvas.drawCircle(c, r * 0.13, Paint()..color = AppColors.cream);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
