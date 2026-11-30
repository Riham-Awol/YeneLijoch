import 'package:material_ui/material_ui.dart';

import '../theme/app_colors.dart';

/// Decorative woven-border ribbon inspired by tibeb (hand-woven borders).
class TibebRibbon extends StatelessWidget {
  const TibebRibbon({super.key, this.height = 10});
  final double height;

  @override
  Widget build(BuildContext context) => ExcludeSemantics(
    child: SizedBox(
      height: height,
      width: double.infinity,
      child: CustomPaint(painter: _TibebPainter()),
    ),
  );
}

class _TibebPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawRect(Offset.zero & size, Paint()..color = AppColors.sun);
    const colors = [AppColors.brand, AppColors.berbere, AppColors.sky];
    final w = size.height * 1.4;
    for (var i = 0; i * w < size.width; i++) {
      final path = Path()
        ..moveTo(i * w, size.height)
        ..lineTo(i * w + w / 2, 0)
        ..lineTo(i * w + w, size.height)
        ..close();
      canvas.drawPath(path, Paint()..color = colors[i % 3]);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
