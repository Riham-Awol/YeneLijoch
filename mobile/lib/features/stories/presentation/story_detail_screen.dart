import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../app/routes.dart';
import '../../../core/l10n/error_messages.dart';
import '../../../core/network/api_exception.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/widgets/app_button.dart';
import '../../../l10n/app_localizations.dart';
import '../../library/presentation/widgets/library_widgets.dart';
import '../../profiles/application/profiles_controller.dart';
import '../application/stories_providers.dart';
import 'widgets/story_image.dart';

class StoryDetailScreen extends ConsumerWidget {
  const StoryDetailScreen({super.key, required this.slug});
  final String slug;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final t = AppLocalizations.of(context);
    final detail = ref.watch(storyDetailProvider(slug));
    return Scaffold(
      appBar: AppBar(title: Text(detail.value?.card.title ?? '')),
      body: AsyncBody(
        value: detail,
        onRetry: () => ref.invalidate(storyDetailProvider(slug)),
        builder: (d) {
          final progress = ref.watch(storyProgressProvider(d.card.id)).value;
          final favs = ref.watch(bookmarksProvider).value ?? const [];
          final isFav = favs.any((b) => b.story.id == d.card.id);
          final text = Theme.of(context).textTheme;

          Future<void> toggleFav() async {
            final child = ref.read(activeChildProvider).value;
            if (child == null) return;
            final repo = ref.read(storiesRepositoryProvider);
            try {
              isFav
                  ? await repo.removeBookmark(child.id, d.card.id)
                  : await repo.bookmark(child.id, d.card.id);
              ref.invalidate(bookmarksProvider);
            } on ApiException catch (e) {
              if (context.mounted) {
                ScaffoldMessenger.of(
                  context,
                ).showSnackBar(SnackBar(content: Text(localizedError(t, e))));
              }
            }
          }

          final resumePage = progress != null && !progress.completed
              ? progress.slidePosition
              : null;
          return ListView(
            padding: const EdgeInsets.only(bottom: AppSpacing.xl),
            children: [
              AspectRatio(
                aspectRatio: 8 / 5,
                child: StoryImageView(
                  image: d.card.cover,
                  semanticLabel: d.card.title,
                ),
              ),
              Padding(
                padding: const EdgeInsets.all(AppSpacing.lg),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Expanded(
                          child: Text(d.card.title, style: text.headlineMedium),
                        ),
                        IconButton.filledTonal(
                          key: const ValueKey('favorite-toggle'),
                          iconSize: 30,
                          tooltip: isFav ? t.removeFavorite : t.addFavorite,
                          onPressed: toggleFav,
                          icon: Icon(
                            isFav
                                ? Icons.favorite_rounded
                                : Icons.favorite_border_rounded,
                            color: AppColors.berbere,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      children: [
                        Pill(
                          t.agesLabel(d.card.minAge, d.card.maxAge),
                          color: AppColors.brandDark,
                          icon: Icons.child_care_rounded,
                        ),
                        Pill(
                          t.pagesCount(d.slides.length),
                          color: AppColors.inkMuted,
                          icon: Icons.menu_book_rounded,
                        ),
                        for (final c in d.card.communities)
                          Pill(
                            c.name,
                            color: AppColors.sky,
                            icon: Icons.groups_rounded,
                          ),
                        ...contentBadges(
                          context,
                          sample: d.card.isSample,
                          fallback: d.card.isFallback,
                        ),
                      ],
                    ),
                    if (d.card.description != null) ...[
                      const SizedBox(height: AppSpacing.md),
                      Text(d.card.description!, style: text.bodyLarge),
                    ],
                    const SizedBox(height: AppSpacing.lg),
                    AppButton(
                      key: const ValueKey('read-button'),
                      label: resumePage != null
                          ? t.continueFromPage(resumePage)
                          : (progress?.completed ?? false)
                          ? t.readAgain
                          : t.readStory,
                      icon: Icons.auto_stories_rounded,
                      onPressed: () => context.push(
                        Routes.storyReader(d.card.slug, page: resumePage ?? 1),
                      ),
                    ),
                    if (d.learningObjectives.isNotEmpty) ...[
                      SectionTitle(t.whatYoullLearn),
                      for (final o in d.learningObjectives)
                        Padding(
                          padding: const EdgeInsets.only(bottom: 6),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Icon(
                                Icons.star_rounded,
                                color: AppColors.sun,
                              ),
                              const SizedBox(width: 8),
                              Expanded(child: Text(o, style: text.bodyLarge)),
                            ],
                          ),
                        ),
                    ],
                    if (d.characters.isNotEmpty) ...[
                      SectionTitle(t.charactersTitle),
                      Wrap(
                        spacing: 16,
                        runSpacing: 12,
                        children: [
                          for (final c in d.characters)
                            SizedBox(
                              width: 96,
                              child: Column(
                                children: [
                                  ClipOval(
                                    child: SizedBox.square(
                                      dimension: 72,
                                      child: c.reference == null
                                          ? Container(
                                              color: AppColors.sunSoft,
                                              child: Center(
                                                child: Text(
                                                  c.name.characters.first,
                                                  style: text.headlineSmall,
                                                ),
                                              ),
                                            )
                                          : StoryImageView(image: c.reference),
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    c.name,
                                    style: text.titleSmall,
                                    textAlign: TextAlign.center,
                                  ),
                                ],
                              ),
                            ),
                        ],
                      ),
                    ],
                  ],
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}
