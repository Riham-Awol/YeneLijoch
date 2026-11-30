import 'package:cached_network_image/cached_network_image.dart';
import 'package:material_ui/material_ui.dart';

import '../../../../core/theme/app_colors.dart';
import '../../domain/story_models.dart';

/// Widget tests have no network/plugins: they switch this off to render placeholders.
bool storyImagesUseNetwork = true;

/// Loads the smallest image variant that is sharp at this size, with caching.
class StoryImageView extends StatelessWidget {
  const StoryImageView({
    super.key,
    required this.image,
    this.fit = BoxFit.cover,
    this.semanticLabel,
  });
  final StoryImage? image;
  final BoxFit fit;
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    if (image == null) return Container(color: AppColors.line);
    if (!storyImagesUseNetwork) {
      return Semantics(
        image: true,
        label: semanticLabel,
        child: Container(
          key: ValueKey('img-${image!.url}'),
          color: AppColors.sunSoft,
        ),
      );
    }
    return LayoutBuilder(
      builder: (context, c) {
        final px =
            (c.maxWidth.isFinite
                ? c.maxWidth
                : MediaQuery.sizeOf(context).width) *
            MediaQuery.devicePixelRatioOf(context);
        final url = image!.urlFor(px);
        return Semantics(
          image: true,
          label: semanticLabel,
          child: CachedNetworkImage(
            imageUrl: url,
            fit: fit,
            width: double.infinity,
            height: double.infinity,
            fadeInDuration: const Duration(milliseconds: 200),
            placeholder: (_, _) => Container(color: AppColors.sunSoft),
            errorWidget: (_, _, _) => Container(
              color: AppColors.line,
              child: const Icon(
                Icons.image_not_supported_outlined,
                color: AppColors.inkMuted,
              ),
            ),
          ),
        );
      },
    );
  }
}

/// Warms the cache for the next page so turning pages feels instant.
void precacheStoryImage(BuildContext context, StoryImage? image) {
  if (image == null || !storyImagesUseNetwork) return;
  final px =
      MediaQuery.sizeOf(context).width * MediaQuery.devicePixelRatioOf(context);
  precacheImage(CachedNetworkImageProvider(image.urlFor(px)), context).ignore();
}
