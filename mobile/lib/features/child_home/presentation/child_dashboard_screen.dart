import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../app/routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/widgets/app_button.dart';
import '../../../core/widgets/app_page.dart';
import '../../../core/widgets/brand_logo.dart';
import '../../../l10n/app_localizations.dart';
import '../../profiles/application/profiles_controller.dart';
import '../../profiles/presentation/widgets/avatar_circle.dart';

/// Placeholder home for the active child. Stories arrive in a later phase.
class ChildDashboardScreen extends ConsumerWidget {
  const ChildDashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final t = AppLocalizations.of(context);
    final child = ref.watch(activeChildProvider).value;
    if (child == null) return const Scaffold(body: Center(child: CircularProgressIndicator()));
    final text = Theme.of(context).textTheme;
    return AppPage(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          AvatarCircle(avatarKey: child.avatarKey, size: 140),
          const SizedBox(height: AppSpacing.lg),
          Text(t.childGreeting(child.nickname), style: text.displayMedium, textAlign: TextAlign.center),
          const SizedBox(height: AppSpacing.lg),
          Semantics(
            button: true,
            label: t.exploreEthiopia,
            child: InkWell(
              key: const ValueKey('open-explore'),
              borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
              onTap: () => context.push(Routes.explore),
              child: Container(
                padding: const EdgeInsets.all(AppSpacing.lg),
                decoration: BoxDecoration(color: AppColors.sunSoft, borderRadius: BorderRadius.circular(AppSpacing.radiusLg), border: Border.all(color: AppColors.sun, width: 2)),
                child: Row(children: [
                  const BrandLogo(size: 64),
                  const SizedBox(width: AppSpacing.md),
                  Expanded(
                    child: ExcludeSemantics(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(t.exploreEthiopia, style: text.headlineSmall),
                        Text(t.exploreSubtitle, style: text.bodyMedium),
                      ]),
                    ),
                  ),
                  const Icon(Icons.arrow_forward_rounded, size: 32, color: AppColors.brandDark),
                ]),
              ),
            ),
          ),
          const SizedBox(height: AppSpacing.xl),
          AppButton(
            label: t.switchProfile,
            icon: Icons.people_alt_outlined,
            variant: AppButtonVariant.secondary,
            onPressed: () async {
              await ref.read(activeChildProvider.notifier).clear();
              if (context.mounted) context.go(Routes.profiles);
            },
          ),
        ],
      ),
    );
  }
}
