import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_client.dart';
import '../../library/application/library_providers.dart';
import '../../profiles/application/profiles_controller.dart';
import '../data/stories_repository.dart';
import '../domain/story_models.dart';

final storiesRepositoryProvider = Provider(
  (ref) => StoriesRepository(ref.watch(dioProvider)),
);

Duration? _noRetry(int _, Object _) => null;

final storyHomeProvider = FutureProvider.autoDispose<StoryHome>((ref) {
  final c = ref.watch(libraryContextProvider);
  return ref.watch(storiesRepositoryProvider).home(lang: c.lang, age: c.age);
}, retry: _noRetry);

final storySearchProvider = FutureProvider.autoDispose
    .family<List<StoryCard>, String>((ref, q) {
      final c = ref.watch(libraryContextProvider);
      return ref
          .watch(storiesRepositoryProvider)
          .search(lang: c.lang, age: c.age, q: q);
    }, retry: _noRetry);

final storyDetailProvider = FutureProvider.autoDispose
    .family<StoryDetail, String>((ref, slug) {
      final c = ref.watch(libraryContextProvider);
      return ref.watch(storiesRepositoryProvider).story(slug, lang: c.lang);
    }, retry: _noRetry);

String? _childId(Ref ref) => ref.watch(activeChildProvider).value?.id;

final continueReadingProvider = FutureProvider.autoDispose<List<ContinueItem>>((
  ref,
) async {
  final id = _childId(ref);
  if (id == null) return const [];
  return ref
      .watch(storiesRepositoryProvider)
      .continueReading(id, lang: ref.watch(libraryContextProvider).lang);
}, retry: _noRetry);

final bookmarksProvider = FutureProvider.autoDispose<List<BookmarkItem>>((
  ref,
) async {
  final id = _childId(ref);
  if (id == null) return const [];
  return ref
      .watch(storiesRepositoryProvider)
      .bookmarks(id, lang: ref.watch(libraryContextProvider).lang);
}, retry: _noRetry);

final storyProgressProvider = FutureProvider.autoDispose
    .family<ReadingPosition?, String>((ref, storyId) async {
      final id = _childId(ref);
      if (id == null) return null;
      return ref.watch(storiesRepositoryProvider).progress(id, storyId);
    }, retry: _noRetry);

/// The same story in a specific language (the reader can switch narration language). key = "slug|lang".
final storyInLanguageProvider = FutureProvider.autoDispose
    .family<StoryDetail, String>((ref, key) {
      final parts = key.split('|');
      return ref
          .watch(storiesRepositoryProvider)
          .story(parts[0], lang: parts[1]);
    }, retry: _noRetry);
