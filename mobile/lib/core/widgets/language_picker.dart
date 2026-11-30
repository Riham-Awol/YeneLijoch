import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../l10n/app_locales.dart';
import '../l10n/locale_controller.dart';
import '../theme/app_colors.dart';

/// Row of large chips that switch the app language immediately.
class LanguagePicker extends ConsumerWidget {
  const LanguagePicker({super.key, this.onChanged});
  final ValueChanged<AppLanguage>? onChanged;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final current = ref.watch(localeControllerProvider);
    return Wrap(
      alignment: WrapAlignment.center,
      spacing: 10,
      runSpacing: 10,
      children: [
        for (final lang in AppLanguage.values)
          ChoiceChip(
            key: ValueKey('lang-${lang.code}'),
            label: Text(lang.nativeName),
            selected: current == lang,
            selectedColor: AppColors.brand,
            labelStyle: TextStyle(
              color: current == lang ? Colors.white : AppColors.ink,
              fontWeight: FontWeight.w800,
              fontSize: 16,
            ),
            showCheckmark: false,
            onSelected: (_) {
              ref.read(localeControllerProvider.notifier).set(lang);
              onChanged?.call(lang);
            },
          ),
      ],
    );
  }
}
