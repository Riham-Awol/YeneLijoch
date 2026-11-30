import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../app/routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../l10n/app_localizations.dart';
import '../application/library_providers.dart';
import 'widgets/library_widgets.dart';

/// "Explore Ethiopia": search, regions, topics and communities.
class ExploreScreen extends ConsumerWidget {
  const ExploreScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final t = AppLocalizations.of(context);
    final data = ref.watch(exploreProvider);
    return Scaffold(
      appBar: AppBar(title: Text(t.exploreEthiopia)),
      body: RefreshIndicator(
        onRefresh: () => ref.refresh(exploreProvider.future),
        child: ListView(
          padding: const EdgeInsets.fromLTRB(
            AppSpacing.lg,
            0,
            AppSpacing.lg,
            AppSpacing.xl,
          ),
          children: [
            Text(
              t.exploreSubtitle,
              style: Theme.of(context).textTheme.bodyLarge
                  ?.copyWith(color: AppColors.inkMuted),
            ),
            const SizedBox(height: AppSpacing.md),
            _SearchField(
              onSubmitted: (q) => context.push(
                '${Routes.librarySearch}?q=${Uri.encodeQueryComponent(q)}',
              ),
            ),
            AsyncBody(
              value: data,
              onRetry: () => ref.invalidate(exploreProvider),
              builder: (d) => Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (d.regions.isNotEmpty) ...[
                    const SizedBox(height: AppSpacing.md),
                    SizedBox(
                      height: 48,
                      child: ListView(
                        scrollDirection: Axis.horizontal,
                        children: [
                          for (final r in d.regions)
                            Padding(
                              padding: const EdgeInsets.only(right: 8),
                              child: ActionChip(
                                avatar: const Icon(
                                  Icons.place_rounded,
                                  size: 18,
                                ),
                                label: Text(r.name),
                                onPressed: () => context.push(
                                  '${Routes.libraryCommunities}?region=${r.id}',
                                ),
                              ),
                            ),
                        ],
                      ),
                    ),
                  ],
                  SectionTitle(
                    t.communitiesTitle,
                    action: t.viewAll,
                    onAction: () => context.push(Routes.libraryCommunities),
                  ),
                  for (final c in d.communities.take(5))
                    Padding(
                      padding: const EdgeInsets.only(bottom: 10),
                      child: CommunityTile(community: c),
                    ),
                  SectionTitle(
                    t.categoriesTitle,
                    action: t.viewAll,
                    onAction: () => context.push(Routes.libraryCategories),
                  ),
                  TileGrid(
                    children: [
                      for (final c in d.categories) CategoryTile(category: c),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _SearchField extends StatelessWidget {
  const _SearchField({super.key, required this.onSubmitted, this.initial});
  final ValueChanged<String> onSubmitted;
  final String? initial;

  @override
  Widget build(BuildContext context) => TextField(
    key: const ValueKey('library-search'),
    controller: initial == null ? null : TextEditingController(text: initial),
    textInputAction: TextInputAction.search,
    decoration: InputDecoration(
      hintText: AppLocalizations.of(context).searchHint,
      prefixIcon: const Icon(Icons.search_rounded),
    ),
    onSubmitted: (v) {
      if (v.trim().isNotEmpty) onSubmitted(v.trim());
    },
  );
}

/// Exposed for the search screen.
class LibrarySearchField extends _SearchField {
  const LibrarySearchField({
    super.key,
    required super.onSubmitted,
    super.initial,
  });
}
