import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../app/routes.dart';
import '../../../core/l10n/error_messages.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/widgets/app_button.dart';
import '../../../core/widgets/app_page.dart';
import '../../../core/widgets/error_banner.dart';
import '../../../l10n/app_localizations.dart';
import '../application/auth_controller.dart';

/// Step 2: a parent/guardian reads what we collect and gives consent.
class ConsentScreen extends ConsumerStatefulWidget {
  const ConsentScreen({super.key});

  @override
  ConsumerState<ConsentScreen> createState() => _ConsentScreenState();
}

class _ConsentScreenState extends ConsumerState<ConsentScreen> {
  bool _agreed = false;

  @override
  Widget build(BuildContext context) {
    final t = AppLocalizations.of(context);
    final version = ref.watch(consentVersionProvider);
    final text = Theme.of(context).textTheme;
    final points = [
      (Icons.badge_outlined, t.consentPoint1),
      (Icons.no_photography_outlined, t.consentPoint2),
      (Icons.edit_note, t.consentPoint3),
      (Icons.lock_outline, t.consentPoint4),
    ];

    return AppPage(
      showBack: true,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const Icon(Icons.family_restroom, size: 64, color: AppColors.brand),
          const SizedBox(height: AppSpacing.md),
          Text(
            t.consentTitle,
            style: text.headlineMedium,
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: AppSpacing.sm),
          Text(
            t.consentIntro,
            style: text.bodyLarge,
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: AppSpacing.lg),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(AppSpacing.md),
              child: Column(
                children: [
                  for (final (icon, line) in points)
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 8),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Icon(icon, color: AppColors.brand),
                          const SizedBox(width: 12),
                          Expanded(child: Text(line, style: text.bodyMedium)),
                        ],
                      ),
                    ),
                ],
              ),
            ),
          ),
          const SizedBox(height: AppSpacing.md),
          version.when(
            loading: () => const Center(
              child: Padding(
                padding: EdgeInsets.all(16),
                child: CircularProgressIndicator(),
              ),
            ),
            error: (e, _) => Column(
              children: [
                ErrorBanner(localizedError(t, e)),
                AppButton(
                  label: t.tryAgain,
                  variant: AppButtonVariant.secondary,
                  onPressed: () => ref.invalidate(consentVersionProvider),
                ),
              ],
            ),
            data: (v) => Column(
              children: [
                CheckboxListTile(
                  key: const ValueKey('consent-checkbox'),
                  value: _agreed,
                  onChanged: (x) => setState(() => _agreed = x ?? false),
                  controlAffinity: ListTileControlAffinity.leading,
                  contentPadding: EdgeInsets.zero,
                  title: Text(
                    t.consentCheckbox(v),
                    style: text.bodyMedium?.copyWith(
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
                const SizedBox(height: AppSpacing.md),
                AppButton(
                  label: t.consentContinue,
                  onPressed: _agreed
                      ? () {
                          ref.read(consentProvider.notifier).accept(v);
                          context.push(Routes.register);
                        }
                      : null,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
