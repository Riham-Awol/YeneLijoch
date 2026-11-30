import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../../app/routes.dart';
import '../../../../core/l10n/error_messages.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/widgets/app_button.dart';
import '../../../../core/widgets/error_banner.dart';
import '../../../../l10n/app_localizations.dart';
import '../../domain/library_models.dart';
import 'category_style.dart';

/// Loading / error-with-retry / data for an AsyncValue.
class AsyncBody<T> extends StatelessWidget {
  const AsyncBody({
    super.key,
    required this.value,
    required this.onRetry,
    required this.builder,
  });
  final AsyncValue<T> value;
  final VoidCallback onRetry;
  final Widget Function(T data) builder;

  @override
  Widget build(BuildContext context) => value.when(
    loading: () => const Center(
      child: Padding(
        padding: EdgeInsets.all(48),
        child: CircularProgressIndicator(),
      ),
    ),
    error: (e, _) => Padding(
      padding: const EdgeInsets.all(AppSpacing.lg),
      child: Column(
        children: [
          ErrorBanner(localizedError(AppLocalizations.of(context), e)),
          AppButton(
            label: AppLocalizations.of(context).tryAgain,
            variant: AppButtonVariant.secondary,
            onPressed: onRetry,
          ),
        ],
      ),
    ),
    data: builder,
  );
}

class Pill extends StatelessWidget {
  const Pill(
    this.text, {
    super.key,
    this.color = AppColors.inkMuted,
    this.icon,
  });
  final String text;
  final Color color;
  final IconData? icon;

  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
    decoration: BoxDecoration(
      color: color.withValues(alpha: 0.12),
      borderRadius: BorderRadius.circular(99),
    ),
    child: Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        if (icon != null) ...[
          Icon(icon, size: 14, color: color),
          const SizedBox(width: 4),
        ],
        Flexible(
          child: Text(
            text,
            style: TextStyle(
              color: color,
              fontWeight: FontWeight.w800,
              fontSize: 13,
            ),
          ),
        ),
      ],
    ),
  );
}

/// Badges shown on content that is a sample, a placeholder, or not in the child's language.
List<Widget> contentBadges(
  BuildContext context, {
  bool sample = false,
  bool placeholder = false,
  bool fallback = false,
}) {
  final t = AppLocalizations.of(context);
  return [
    if (sample)
      Pill(
        t.sampleBadge,
        color: const Color(0xFF7B4FD6),
        icon: Icons.science_outlined,
      ),
    if (placeholder)
      Pill(
        t.comingSoonBadge,
        color: const Color(0xFFB7791F),
        icon: Icons.hourglass_top_rounded,
      ),
    if (fallback)
      Pill(
        t.notInYourLanguage,
        color: AppColors.sky,
        icon: Icons.translate_rounded,
      ),
  ];
}

class SectionTitle extends StatelessWidget {
  const SectionTitle(this.text, {super.key, this.action, this.onAction});
  final String text;
  final String? action;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(top: AppSpacing.lg, bottom: AppSpacing.sm),
    child: Row(
      children: [
        Expanded(
          child: Semantics(
            header: true,
            child: Text(text, style: Theme.of(context).textTheme.headlineSmall),
          ),
        ),
        if (action != null)
          TextButton(onPressed: onAction, child: Text(action!)),
      ],
    ),
  );
}

/// Colourful topic tile.
class CategoryTile extends StatelessWidget {
  const CategoryTile({
    super.key,
    required this.category,
    this.onTap,
    this.showCount = true,
  });
  final CategoryCard category;
  final VoidCallback? onTap;
  final bool showCount;

  @override
  Widget build(BuildContext context) {
    final color = hexColor(category.colorHex);
    return Semantics(
      button: true,
      label: category.name,
      child: InkWell(
        key: ValueKey('category-${category.slug}'),
        borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        onTap:
            onTap ?? () => context.push(Routes.libraryCategory(category.slug)),
        child: Container(
          padding: const EdgeInsets.all(14),
          constraints: const BoxConstraints(minHeight: 112),
          decoration: BoxDecoration(
            color: color.withValues(alpha: 0.14),
            borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
            border: Border.all(color: color.withValues(alpha: 0.35), width: 2),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              CircleAvatar(
                radius: 20,
                backgroundColor: color,
                child: Icon(
                  categoryIcon(category.iconKey),
                  color: Colors.white,
                  size: 22,
                ),
              ),
              const SizedBox(height: 10),
              ExcludeSemantics(
                child: Text(
                  category.name,
                  style: Theme.of(context).textTheme.titleSmall,
                  maxLines: 3,
                ),
              ),
              if (showCount)
                ExcludeSemantics(
                  child: Text(
                    AppLocalizations.of(context).factCount(category.factCount),
                    style: const TextStyle(
                      color: AppColors.inkMuted,
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Community card with a monogram (illustrations arrive with the media phase).
class CommunityTile extends StatelessWidget {
  const CommunityTile({super.key, required this.community, this.width});
  final CommunityCard community;
  final double? width;

  static const _palette = [
    Color(0xFF1F8A5B),
    Color(0xFFD64533),
    Color(0xFF3A86FF),
    Color(0xFFE8711A),
    Color(0xFF7B4FD6),
    Color(0xFF2E9E8F),
  ];

  @override
  Widget build(BuildContext context) {
    final color =
        _palette[community.slug.codeUnits.fold(0, (a, b) => a + b) %
            _palette.length];
    return SizedBox(
      width: width,
      child: Card(
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          key: ValueKey('community-${community.slug}'),
          onTap: () => context.push(Routes.libraryCommunity(community.slug)),
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Row(
              children: [
                CircleAvatar(
                  radius: 30,
                  backgroundColor: color.withValues(alpha: 0.15),
                  child: Text(
                    community.name.characters.first,
                    style: TextStyle(
                      color: color,
                      fontSize: 28,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        community.name,
                        style: Theme.of(context).textTheme.titleLarge,
                      ),
                      if (community.regions.isNotEmpty)
                        Text(
                          community.regions.map((r) => r.name).join(' · '),
                          style: const TextStyle(
                            color: AppColors.inkMuted,
                            fontWeight: FontWeight.w600,
                          ),
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                        ),
                      const SizedBox(height: 6),
                      Wrap(
                        spacing: 6,
                        runSpacing: 6,
                        children: contentBadges(
                          context,
                          sample: community.isSample,
                          placeholder: community.isPlaceholder,
                          fallback: community.isFallback,
                        ),
                      ),
                    ],
                  ),
                ),
                const Icon(
                  Icons.chevron_right_rounded,
                  color: AppColors.inkMuted,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// A "Did you know?" fact card. Sources open in a sheet (for parents).
class FactCardView extends StatelessWidget {
  const FactCardView({
    super.key,
    required this.fact,
    this.showCommunity = true,
  });
  final CulturalFactCard fact;
  final bool showCommunity;

  void _showSources(BuildContext context) {
    final t = AppLocalizations.of(context);
    showModalBottomSheet<void>(
      context: context,
      showDragHandle: true,
      builder: (ctx) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(24, 0, 24, 24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(t.sourcesTitle, style: Theme.of(ctx).textTheme.titleLarge),
              const SizedBox(height: 12),
              for (final s in fact.sources)
                Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: Text(
                    [
                      s.title,
                      if (s.citation != null) s.citation!,
                      if (s.url != null) s.url!,
                    ].join(' — '),
                    style: Theme.of(ctx).textTheme.bodyMedium,
                  ),
                ),
              if (fact.isSample)
                Text(
                  t.sampleNotice,
                  style: const TextStyle(
                    color: Color(0xFF7B4FD6),
                    fontWeight: FontWeight.w700,
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final color = fact.category == null
        ? AppColors.brand
        : hexColor(fact.category!.colorHex);
    final text = Theme.of(context).textTheme;
    return Container(
      key: ValueKey('fact-${fact.id}'),
      margin: const EdgeInsets.only(bottom: AppSpacing.md),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
        border: Border.all(color: color.withValues(alpha: 0.4), width: 2),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.fromLTRB(16, 12, 8, 12),
            decoration: BoxDecoration(
              color: color.withValues(alpha: 0.12),
              borderRadius: const BorderRadius.vertical(
                top: Radius.circular(AppSpacing.radiusLg - 2),
              ),
            ),
            child: Row(
              children: [
                Icon(categoryIcon(fact.category?.iconKey ?? ''), color: color),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    fact.category?.name ?? '',
                    style: TextStyle(color: color, fontWeight: FontWeight.w800),
                  ),
                ),
                if (fact.sources.isNotEmpty)
                  IconButton(
                    tooltip: AppLocalizations.of(context).sourcesTitle,
                    icon: const Icon(Icons.info_outline_rounded),
                    color: color,
                    onPressed: () => _showSources(context),
                  ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(fact.title, style: text.titleLarge),
                const SizedBox(height: 6),
                Text(fact.body, style: text.bodyLarge),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: [
                    if (showCommunity && fact.communityName != null)
                      Pill(
                        fact.communityName!,
                        color: AppColors.brandDark,
                        icon: Icons.groups_rounded,
                      ),
                    ...contentBadges(
                      context,
                      sample: fact.isSample,
                      fallback: fact.isFallback,
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Responsive grid whose tiles grow with their content (safe for large text sizes).
class TileGrid extends StatelessWidget {
  const TileGrid({
    super.key,
    required this.children,
    this.minTileWidth = 150,
    this.spacing = 12,
  });
  final List<Widget> children;
  final double minTileWidth;
  final double spacing;

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, c) {
      final cols = (c.maxWidth / (minTileWidth + spacing)).floor().clamp(1, 6);
      final w = (c.maxWidth - spacing * (cols - 1)) / cols;
      return Wrap(
        spacing: spacing,
        runSpacing: spacing,
        children: [
          for (final child in children) SizedBox(width: w, child: child),
        ],
      );
    },
  );
}
