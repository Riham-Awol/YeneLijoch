import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/theme/app_spacing.dart';
import '../../../core/widgets/app_page.dart';
import '../../../l10n/app_localizations.dart';
import '../domain/avatars.dart';
import 'widgets/avatar_circle.dart';

/// Full-screen avatar grid. Pops with the chosen avatar key.
class AvatarPickerScreen extends StatelessWidget {
  const AvatarPickerScreen({super.key, this.selected});
  final String? selected;

  @override
  Widget build(BuildContext context) {
    final t = AppLocalizations.of(context);
    return AppPage(
      title: t.avatarTitle,
      child: GridView.count(
        crossAxisCount: MediaQuery.sizeOf(context).width > 480 ? 4 : 3,
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        mainAxisSpacing: AppSpacing.md,
        crossAxisSpacing: AppSpacing.md,
        children: [
          for (final a in avatars)
            Semantics(
              button: true,
              selected: a.key == selected,
              label: a.label,
              child: InkWell(
                key: ValueKey('avatar-${a.key}'),
                customBorder: const CircleBorder(),
                onTap: () => context.pop(a.key),
                child: Center(
                  child: AvatarCircle(
                    avatarKey: a.key,
                    size: 92,
                    selected: a.key == selected,
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}
