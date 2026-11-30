import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../app/routes.dart';
import '../../../core/l10n/app_locales.dart';
import '../../../core/l10n/locale_controller.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/widgets/app_button.dart';
import '../../../core/widgets/app_page.dart';
import '../../../l10n/app_localizations.dart';

/// Step 1 of onboarding: choose the app language.
class LanguageScreen extends ConsumerWidget {
  const LanguageScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final t = AppLocalizations.of(context);
    final current = ref.watch(localeControllerProvider);
    final greetings = {
      AppLanguage.en: 'Hello!',
      AppLanguage.am: 'ሰላም!',
      AppLanguage.om: 'Akkam!',
    };
    return AppPage(
      showBack: true,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            t.languageTitle,
            style: Theme.of(context).textTheme.headlineMedium,
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: AppSpacing.sm),
          Text(
            t.languageSubtitle,
            style: Theme.of(context).textTheme.bodyLarge
                ?.copyWith(color: AppColors.inkMuted),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: AppSpacing.lg),
          for (final lang in AppLanguage.values)
            Padding(
              padding: const EdgeInsets.only(bottom: AppSpacing.md),
              child: Semantics(
                selected: lang == current,
                button: true,
                child: InkWell(
                  key: ValueKey('language-card-${lang.code}'),
                  borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
                  onTap: () =>
                      ref.read(localeControllerProvider.notifier).set(lang),
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 200),
                    padding: const EdgeInsets.all(20),
                    decoration: BoxDecoration(
                      color: lang == current
                          ? AppColors.brandSoft
                          : Colors.white,
                      borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
                      border: Border.all(
                        color: lang == current
                            ? AppColors.brand
                            : AppColors.line,
                        width: lang == current ? 3 : 2,
                      ),
                    ),
                    child: Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                lang.nativeName,
                                style: Theme.of(context).textTheme.titleLarge,
                              ),
                              Text(
                                greetings[lang]!,
                                style: Theme.of(context).textTheme.bodyLarge
                                    ?.copyWith(color: AppColors.inkMuted),
                              ),
                            ],
                          ),
                        ),
                        Icon(
                          lang == current
                              ? Icons.check_circle
                              : Icons.circle_outlined,
                          color: lang == current
                              ? AppColors.brand
                              : AppColors.line,
                          size: 32,
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          const SizedBox(height: AppSpacing.md),
          AppButton(
            label: t.continueLabel,
            icon: Icons.arrow_forward_rounded,
            onPressed: () => context.push(Routes.consent),
          ),
        ],
      ),
    );
  }
}
