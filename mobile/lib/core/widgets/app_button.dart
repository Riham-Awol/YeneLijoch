import 'package:material_ui/material_ui.dart';

enum AppButtonVariant { primary, secondary, accent }

/// Large, rounded, child-friendly button with optional icon and loading state.
class AppButton extends StatelessWidget {
  const AppButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.icon,
    this.variant = AppButtonVariant.primary,
    this.loading = false,
    this.expand = true,
  });

  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;
  final AppButtonVariant variant;
  final bool loading;
  final bool expand;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    final child = loading
        ? const SizedBox.square(
            dimension: 24,
            child: CircularProgressIndicator(
              strokeWidth: 3,
              color: Colors.white,
            ),
          )
        : Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (icon != null) ...[
                Icon(icon, size: 24),
                const SizedBox(width: 10),
              ],
              Flexible(child: Text(label, textAlign: TextAlign.center)),
            ],
          );
    final action = loading ? null : onPressed;

    final button = switch (variant) {
      AppButtonVariant.primary => FilledButton(onPressed: action, child: child),
      AppButtonVariant.accent => FilledButton(
        onPressed: action,
        style: FilledButton.styleFrom(
          backgroundColor: scheme.secondary,
          foregroundColor: const Color(0xFF2B1D14),
        ),
        child: child,
      ),
      AppButtonVariant.secondary => OutlinedButton(
        onPressed: action,
        child: child,
      ),
    };
    return Semantics(
      button: true,
      enabled: action != null,
      child: expand ? SizedBox(width: double.infinity, child: button) : button,
    );
  }
}
