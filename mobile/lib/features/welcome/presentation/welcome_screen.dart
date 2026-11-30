import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../app/routes.dart';
import '../../../core/widgets/app_button.dart';

import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/widgets/app_page.dart';
import '../../../core/widgets/brand_logo.dart';
import '../../../core/widgets/language_picker.dart';
import '../../../l10n/app_localizations.dart';
import 'api_status_chip.dart';

class WelcomeScreen extends StatelessWidget {
  const WelcomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final t = AppLocalizations.of(context);
    final text = Theme.of(context).textTheme;
    return AppPage(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const BrandLogo(size: 132),
          const SizedBox(height: AppSpacing.lg),
          Text(
            t.appTitle,
            style: text.displayMedium,
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: AppSpacing.sm),
          Text(
            t.tagline,
            style: text.titleMedium?.copyWith(color: AppColors.inkMuted),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: AppSpacing.lg),
          const LanguagePicker(),
          const SizedBox(height: AppSpacing.xl),
          AppButton(
            label: t.getStarted,
            icon: Icons.arrow_forward_rounded,
            onPressed: () => context.push(Routes.language),
          ),
          const SizedBox(height: AppSpacing.md),
          AppButton(
            label: t.haveAccount,
            variant: AppButtonVariant.secondary,
            onPressed: () => context.push(Routes.login),
          ),
          const SizedBox(height: AppSpacing.lg),
          const ApiStatusChip(),
        ],
      ),
    );
  }
}
