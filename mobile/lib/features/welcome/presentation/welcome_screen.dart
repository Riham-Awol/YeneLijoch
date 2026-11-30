import 'package:material_ui/material_ui.dart';

import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/widgets/app_page.dart';
import '../../../core/widgets/brand_logo.dart';
import '../../../core/widgets/language_picker.dart';
import '../../../l10n/app_localizations.dart';
import 'api_status_chip.dart';

class WelcomeScreen extends StatelessWidget {
  const WelcomeScreen({super.key});

  static const routePath = '/';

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
          Text(t.appTitle, style: text.displayMedium, textAlign: TextAlign.center),
          const SizedBox(height: AppSpacing.sm),
          Text(t.tagline, style: text.titleMedium?.copyWith(color: AppColors.inkMuted), textAlign: TextAlign.center),
          const SizedBox(height: AppSpacing.xl),
          Text(t.chooseLanguage, style: text.titleSmall),
          const SizedBox(height: AppSpacing.md),
          const LanguagePicker(),
          const SizedBox(height: AppSpacing.xl),
          const ApiStatusChip(),
        ],
      ),
    );
  }
}
