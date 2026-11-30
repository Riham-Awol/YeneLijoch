import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../l10n/app_localizations.dart';
import '../application/library_providers.dart';
import 'widgets/category_style.dart';
import 'widgets/library_widgets.dart';

class CategoryListScreen extends ConsumerWidget {
  const CategoryListScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final t = AppLocalizations.of(context);
    final cats = ref.watch(categoriesProvider);
    return Scaffold(
      appBar: AppBar(title: Text(t.categoriesTitle)),
      body: AsyncBody(
        value: cats,
        onRetry: () => ref.invalidate(categoriesProvider),
        builder: (list) => ListView(
          padding: const EdgeInsets.all(AppSpacing.lg),
          children: [
            TileGrid(
              children: [for (final c in list) CategoryTile(category: c)],
            ),
          ],
        ),
      ),
    );
  }
}

class CategoryDetailScreen extends ConsumerWidget {
  const CategoryDetailScreen({super.key, required this.slug, this.communityId});
  final String slug;
  final String? communityId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final t = AppLocalizations.of(context);
    final key = communityId == null ? slug : '$slug|$communityId';
    final detail = ref.watch(categoryDetailProvider(key));
    return Scaffold(
      appBar: AppBar(title: Text(detail.value?.category.name ?? '')),
      body: AsyncBody(
        value: detail,
        onRetry: () => ref.invalidate(categoryDetailProvider(key)),
        builder: (d) {
          final color = hexColor(d.category.colorHex);
          return ListView(
            padding: const EdgeInsets.all(AppSpacing.lg),
            children: [
              Row(
                children: [
                  CircleAvatar(
                    radius: 30,
                    backgroundColor: color,
                    child: Icon(
                      categoryIcon(d.category.iconKey),
                      color: Colors.white,
                      size: 32,
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Text(
                      d.category.name,
                      style: Theme.of(context).textTheme.headlineMedium,
                    ),
                  ),
                ],
              ),
              if (d.category.description != null)
                Padding(
                  padding: const EdgeInsets.only(top: 12),
                  child: Text(
                    d.category.description!,
                    style: Theme.of(context).textTheme.bodyLarge,
                  ),
                ),
              SectionTitle(t.factsTitle),
              if (d.facts.isEmpty)
                Text(
                  t.factCount(0),
                  style: const TextStyle(
                    color: AppColors.inkMuted,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              for (final f in d.facts) FactCardView(fact: f),
              if (d.communities.isNotEmpty && communityId == null) ...[
                SectionTitle(t.communitiesTitle),
                for (final c in d.communities)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: CommunityTile(community: c),
                  ),
              ],
            ],
          );
        },
      ),
    );
  }
}
