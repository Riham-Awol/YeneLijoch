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
    if (child == null) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }
    final text = Theme.of(context).textTheme;
    return AppPage(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          AvatarCircle(avatarKey: child.avatarKey, size: 140),
          const SizedBox(height: AppSpacing.lg),
          Text(
            t.childGreeting(child.nickname),
            style: text.displayMedium,
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: AppSpacing.lg),
          _HomeCard(
            key: const ValueKey('open-stories'),
            icon: Icons.auto_stories_rounded,
            color: AppColors.brand,
            title: t.storiesTitle,
            subtitle: t.storiesSubtitle,
            onTap: () => context.push(Routes.stories),
          ),
          const SizedBox(height: AppSpacing.md),
          Semantics(
            button: true,
            label: t.exploreEthiopia,
            child: InkWell(
              key: const ValueKey('open-explore'),
              borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
              onTap: () => context.push(Routes.explore),
              child: Container(
                padding: const EdgeInsets.all(AppSpacing.lg),
                decoration: BoxDecoration(
                  color: AppColors.sunSoft,
                  borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
                  border: Border.all(color: AppColors.sun, width: 2),
                ),
                child: Row(
                  children: [
                    const BrandLogo(size: 64),
                    const SizedBox(width: AppSpacing.md),
                    Expanded(
                      child: ExcludeSemantics(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(t.exploreEthiopia, style: text.headlineSmall),
                            Text(t.exploreSubtitle, style: text.bodyMedium),
                          ],
                        ),
                      ),
                    ),
                    const Icon(
                      Icons.arrow_forward_rounded,
                      size: 32,
                      color: AppColors.brandDark,
                    ),
                  ],
                ),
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

class _HomeCard extends StatelessWidget {
  const _HomeCard({
    super.key,
    required this.icon,
    required this.color,
    required this.title,
    required this.subtitle,
    required this.onTap,
  });
  final IconData icon;
  final Color color;
  final String title;
  final String subtitle;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    label: title,
    child: InkWell(
      borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(AppSpacing.lg),
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.1),
          borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
          border: Border.all(color: color, width: 2),
        ),
        child: Row(
          children: [
            CircleAvatar(
              radius: 32,
              backgroundColor: color,
              child: Icon(icon, color: Colors.white, size: 34),
            ),
            const SizedBox(width: AppSpacing.md),
            Expanded(
              child: ExcludeSemantics(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: Theme.of(context).textTheme.headlineSmall,
                    ),
                    Text(
                      subtitle,
                      style: Theme.of(context).textTheme.bodyMedium,
                    ),
                  ],
                ),
              ),
            ),
            Icon(Icons.arrow_forward_rounded, size: 32, color: color),
          ],
        ),
      ),
    ),
  );
}
