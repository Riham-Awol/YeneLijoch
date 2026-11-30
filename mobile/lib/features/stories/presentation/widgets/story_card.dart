import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../../app/routes.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../l10n/app_localizations.dart';
import '../../../library/presentation/widgets/library_widgets.dart';
import '../../domain/story_models.dart';
import 'story_image.dart';

class StoryCardView extends StatelessWidget {
  const StoryCardView({
    super.key,
    required this.story,
    this.width = 220,
    this.progressLabel,
  });
  final StoryCard story;
  final double width;
  final String? progressLabel;

  @override
  Widget build(BuildContext context) {
    final t = AppLocalizations.of(context);
    return Semantics(
      button: true,
      label: '${story.title}, ${t.agesLabel(story.minAge, story.maxAge)}',
      excludeSemantics: true,
      child: SizedBox(
        width: width,
        child: Card(
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            key: ValueKey('story-${story.slug}'),
            onTap: () => context.push(Routes.storyDetail(story.slug)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                AspectRatio(
                  aspectRatio: 8 / 5,
                  child: StoryImageView(
                    image: story.cover,
                    semanticLabel: story.title,
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.all(12),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        story.title,
                        style: Theme.of(context).textTheme.titleMedium,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 4),
                      Text(
                        progressLabel ??
                            '${t.agesLabel(story.minAge, story.maxAge)} · ${t.pagesCount(story.slideCount)}',
                        style: const TextStyle(
                          color: AppColors.inkMuted,
                          fontWeight: FontWeight.w700,
                          fontSize: 13,
                        ),
                      ),
                      if (story.isSample || story.isFallback) ...[
                        const SizedBox(height: 6),
                        Wrap(
                          spacing: 4,
                          runSpacing: 4,
                          children: contentBadges(
                            context,
                            sample: story.isSample,
                            fallback: story.isFallback,
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Horizontal shelf of story cards.
class StoryShelf extends StatelessWidget {
  const StoryShelf({
    super.key,
    required this.title,
    required this.stories,
    this.labelFor,
  });
  final String title;
  final List<StoryCard> stories;
  final String? Function(StoryCard)? labelFor;

  @override
  Widget build(BuildContext context) {
    if (stories.isEmpty) return const SizedBox.shrink();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
          child: SectionTitle(title),
        ),
        SizedBox(
          height: 290,
          child: ListView.separated(
            padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
            scrollDirection: Axis.horizontal,
            itemCount: stories.length,
            separatorBuilder: (_, _) => const SizedBox(width: 12),
            itemBuilder: (_, i) => StoryCardView(
              story: stories[i],
              progressLabel: labelFor?.call(stories[i]),
            ),
          ),
        ),
      ],
    );
  }
}
