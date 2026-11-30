import 'package:material_ui/material_ui.dart';

import '../theme/app_spacing.dart';
import 'tibeb_ribbon.dart';

/// Standard page: cream background, tibeb ribbon, safe area, scrollable,
/// centred content limited to a readable width on tablets.
class AppPage extends StatelessWidget {
  const AppPage({
    super.key,
    required this.child,
    this.title,
    this.showBack = false,
    this.padding = const EdgeInsets.all(AppSpacing.lg),
  });

  final Widget child;
  final String? title;
  final bool showBack;
  final EdgeInsets padding;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: title != null || showBack
          ? AppBar(
              title: title != null ? Text(title!) : null,
              automaticallyImplyLeading: showBack,
            )
          : null,
      body: Column(
        children: [
          if (title == null && !showBack) const TibebRibbon(),
          Expanded(
            child: SafeArea(
              top: title == null && !showBack,
              child: LayoutBuilder(
                builder: (context, constraints) => SingleChildScrollView(
                  padding: padding,
                  child: ConstrainedBox(
                    constraints: BoxConstraints(
                      minHeight: constraints.maxHeight - padding.vertical,
                    ),
                    child: Center(
                      child: ConstrainedBox(
                        constraints: const BoxConstraints(maxWidth: 520),
                        child: child,
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
