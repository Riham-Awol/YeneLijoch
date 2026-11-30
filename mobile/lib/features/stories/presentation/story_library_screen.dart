import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../app/routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../l10n/app_localizations.dart';
import '../../library/presentation/widgets/library_widgets.dart';
import '../application/stories_providers.dart';
import '../domain/story_models.dart';
import 'widgets/story_card.dart';
import 'widgets/story_image.dart';

/// Story library: search, featured, continue reading, favourites and collections.
class StoryLibraryScreen extends ConsumerStatefulWidget {
  const StoryLibraryScreen({super.key});

  @override
  ConsumerState<StoryLibraryScreen> createState() => _StoryLibraryScreenState();
}

class _StoryLibraryScreenState extends ConsumerState<StoryLibraryScreen> {
  String _q = '';

  @override
  Widget build(BuildContext context) {
    final t = AppLocalizations.of(context);
    final home = ref.watch(storyHomeProvider);
    final cont = ref.watch(continueReadingProvider).value ?? const [];
    final favs = ref.watch(bookmarksProvider).value ?? const [];
    final inProgress = {
      for (final c in cont.where((c) => !c.position.completed))
        c.story.id: c.position.slidePosition,
    };

    return Scaffold(
      appBar: AppBar(title: Text(t.storiesTitle)),
      body: RefreshIndicator(
        onRefresh: () async {
          ref.invalidate(continueReadingProvider);
          ref.invalidate(bookmarksProvider);
          await ref
              .refresh(storyHomeProvider.future)
              .catchError(
                (Object _) =>
                    const StoryHome(featured: [], newest: [], collections: []),
              );
        },
        child: ListView(
          padding: const EdgeInsets.only(bottom: AppSpacing.xl),
          children: [
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
              child: TextField(
                key: const ValueKey('story-search'),
                textInputAction: TextInputAction.search,
                decoration: InputDecoration(
                  hintText: t.searchStoriesHint,
                  prefixIcon: const Icon(Icons.search_rounded),
                ),
                onSubmitted: (v) => setState(() => _q = v.trim()),
              ),
            ),
            if (_q.isNotEmpty)
              _SearchResults(q: _q)
            else
              AsyncBody(
                value: home,
                onRetry: () => ref.invalidate(storyHomeProvider),
                builder: (h) {
                  if (h.newest.isEmpty) {
                    return Padding(
                      padding: const EdgeInsets.all(32),
                      child: Text(
                        t.noStoriesYet,
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                          color: AppColors.inkMuted,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    );
                  }
                  return Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      if (h.featured.isNotEmpty) _Featured(stories: h.featured),
                      StoryShelf(
                        title: t.continueReading,
                        stories: [
                          for (final c in cont.where(
                            (c) => !c.position.completed,
                          ))
                            c.story,
                        ],
                        labelFor: (s) => t.storyByPage(inProgress[s.id] ?? 1),
                      ),
                      StoryShelf(
                        title: t.favoritesTitle,
                        stories: [for (final b in favs) b.story],
                      ),
                      StoryShelf(title: t.newestStories, stories: h.newest),
                      for (final c in h.collections)
                        StoryShelf(title: c.title, stories: c.stories),
                    ],
                  );
                },
              ),
          ],
        ),
      ),
    );
  }
}

class _Featured extends StatelessWidget {
  const _Featured({required this.stories});
  final List<StoryCard> stories;

  @override
  Widget build(BuildContext context) {
    final t = AppLocalizations.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
          child: SectionTitle(t.featuredStories),
        ),
        SizedBox(
          height: 230,
          child: PageView.builder(
            controller: PageController(viewportFraction: 0.88),
            itemCount: stories.length,
            itemBuilder: (_, i) {
              final s = stories[i];
              return Padding(
                padding: const EdgeInsets.symmetric(horizontal: 6),
                child: Semantics(
                  button: true,
                  label: s.title,
                  excludeSemantics: true,
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
                    child: InkWell(
                      key: ValueKey('featured-${s.slug}'),
                      onTap: () => context.push(Routes.storyDetail(s.slug)),
                      child: Stack(
                        fit: StackFit.expand,
                        children: [
                          StoryImageView(
                            image: s.cover,
                            semanticLabel: s.title,
                          ),
                          const DecoratedBox(
                            decoration: BoxDecoration(
                              gradient: LinearGradient(
                                begin: Alignment.topCenter,
                                end: Alignment.bottomCenter,
                                colors: [Colors.transparent, Color(0xCC000000)],
                                stops: [0.45, 1],
                              ),
                            ),
                          ),
                          Positioned(
                            left: 16,
                            right: 16,
                            bottom: 14,
                            child: Text(
                              s.title,
                              style: Theme.of(context).textTheme.headlineSmall
                                  ?.copyWith(color: Colors.white),
                              maxLines: 2,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}

class _SearchResults extends ConsumerWidget {
  const _SearchResults({required this.q});
  final String q;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final results = ref.watch(storySearchProvider(q));
    return AsyncBody(
      value: results,
      onRetry: () => ref.invalidate(storySearchProvider(q)),
      builder: (list) => list.isEmpty
          ? Padding(
              padding: const EdgeInsets.all(32),
              child: Text(
                AppLocalizations.of(context).noResults,
                textAlign: TextAlign.center,
              ),
            )
          : Padding(
              padding: const EdgeInsets.all(AppSpacing.lg),
              child: TileGrid(
                minTileWidth: 200,
                children: [
                  for (final s in list)
                    StoryCardView(story: s, width: double.infinity),
                ],
              ),
            ),
    );
  }
}
