import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../app/routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/widgets/tibeb_ribbon.dart';
import '../../../l10n/app_localizations.dart';
import '../application/library_providers.dart';
import 'widgets/library_widgets.dart';

class CommunityDetailScreen extends ConsumerWidget {
  const CommunityDetailScreen({super.key, required this.slug});
  final String slug;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final t = AppLocalizations.of(context);
    final detail = ref.watch(communityDetailProvider(slug));
    final text = Theme.of(context).textTheme;
    return Scaffold(
      appBar: AppBar(title: Text(detail.value?.card.name ?? '')),
      body: AsyncBody(
        value: detail,
        onRetry: () => ref.invalidate(communityDetailProvider(slug)),
        builder: (d) => ListView(
          padding: const EdgeInsets.only(bottom: AppSpacing.xl),
          children: [
            const TibebRibbon(),
            Padding(
              padding: const EdgeInsets.all(AppSpacing.lg),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(d.card.name, style: text.displayMedium),
                  if (d.card.alternativeNames != null)
                    Text(
                      d.card.alternativeNames!,
                      style: text.titleMedium?.copyWith(
                        color: AppColors.inkMuted,
                      ),
                    ),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 6,
                    runSpacing: 6,
                    children: contentBadges(
                      context,
                      sample: d.card.isSample,
                      placeholder: d.card.isPlaceholder,
                      fallback: d.card.isFallback,
                    ),
                  ),
                  if (d.overview != null) ...[
                    const SizedBox(height: AppSpacing.md),
                    Container(
                      padding: const EdgeInsets.all(AppSpacing.md),
                      decoration: BoxDecoration(
                        color: d.card.isPlaceholder
                            ? AppColors.sunSoft
                            : Colors.white,
                        borderRadius: BorderRadius.circular(
                          AppSpacing.radiusMd,
                        ),
                      ),
                      child: Text(d.overview!, style: text.bodyLarge),
                    ),
                  ],
                  if (d.greeting != null) ...[
                    const SizedBox(height: AppSpacing.md),
                    Pill(
                      d.greeting!,
                      color: AppColors.brand,
                      icon: Icons.waving_hand_rounded,
                    ),
                  ],

                  SectionTitle(t.whereTheyLive),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      for (final r in d.regions) ...[
                        ActionChip(
                          avatar: const Icon(Icons.place_rounded, size: 18),
                          label: Text(r.name),
                          onPressed: () => context.push(
                            '${Routes.libraryCommunities}?region=${r.id}',
                          ),
                        ),
                        for (final l in r.locations)
                          Chip(
                            avatar: const Icon(
                              Icons.location_city_rounded,
                              size: 18,
                            ),
                            label: Text(l.name),
                          ),
                      ],
                    ],
                  ),

                  if (d.categories.isNotEmpty) ...[
                    SectionTitle(t.categoriesTitle),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        for (final c in d.categories)
                          SizedBox(
                            width: 160,
                            child: CategoryTile(
                              category: c,
                              onTap: () => context.push(
                                Routes.libraryCategory(
                                  c.slug,
                                  communityId: d.card.id,
                                ),
                              ),
                            ),
                          ),
                      ],
                    ),
                  ],

                  if (d.facts.isNotEmpty) ...[
                    SectionTitle(t.factsTitle),
                    for (final f in d.facts)
                      FactCardView(fact: f, showCommunity: false),
                  ],

                  if (d.related.isNotEmpty) ...[
                    SectionTitle(t.relatedCommunities),
                    for (final c in d.related)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 10),
                        child: CommunityTile(community: c),
                      ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
