import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/l10n/locale_controller.dart';
import '../../../core/network/api_client.dart';
import '../../profiles/application/profiles_controller.dart';
import '../data/library_repository.dart';
import '../domain/library_models.dart';

final libraryRepositoryProvider = Provider(
  (ref) => LibraryRepository(ref.watch(dioProvider)),
);

/// Content language and age come from the active child (story language), else the app language.
class LibraryContext {
  const LibraryContext(this.lang, this.age);
  final String lang;
  final int? age;
  @override
  bool operator ==(Object other) =>
      other is LibraryContext && other.lang == lang && other.age == age;
  @override
  int get hashCode => Object.hash(lang, age);
}

final libraryContextProvider = Provider<LibraryContext>((ref) {
  final child = ref.watch(activeChildProvider).value;
  return LibraryContext(
    child?.preferredLanguage ?? ref.watch(localeControllerProvider).code,
    child?.age,
  );
});

Duration? _noRetry(int _, Object _) => null;

final exploreProvider = FutureProvider.autoDispose<ExploreData>((ref) {
  final c = ref.watch(libraryContextProvider);
  return ref.watch(libraryRepositoryProvider).explore(lang: c.lang, age: c.age);
}, retry: _noRetry);

/// Filters for the community list.
class CommunityFilter {
  const CommunityFilter({this.q, this.regionId, this.categoryId});
  final String? q;
  final String? regionId;
  final String? categoryId;
  @override
  bool operator ==(Object other) =>
      other is CommunityFilter &&
      other.q == q &&
      other.regionId == regionId &&
      other.categoryId == categoryId;
  @override
  int get hashCode => Object.hash(q, regionId, categoryId);
}

final communityListProvider = FutureProvider.autoDispose
    .family<List<CommunityCard>, CommunityFilter>((ref, f) {
      final c = ref.watch(libraryContextProvider);
      return ref
          .watch(libraryRepositoryProvider)
          .communities(
            lang: c.lang,
            q: f.q,
            regionId: f.regionId,
            categoryId: f.categoryId,
          );
    }, retry: _noRetry);

final communityDetailProvider = FutureProvider.autoDispose
    .family<CommunityDetail, String>((ref, slug) {
      final c = ref.watch(libraryContextProvider);
      return ref
          .watch(libraryRepositoryProvider)
          .community(slug, lang: c.lang, age: c.age);
    }, retry: _noRetry);

final categoriesProvider = FutureProvider.autoDispose<List<CategoryCard>>((
  ref,
) {
  final c = ref.watch(libraryContextProvider);
  return ref
      .watch(libraryRepositoryProvider)
      .categories(lang: c.lang, age: c.age);
}, retry: _noRetry);

/// key = "slug" or "slug|communityId"
final categoryDetailProvider = FutureProvider.autoDispose
    .family<CategoryDetail, String>((ref, key) {
      final c = ref.watch(libraryContextProvider);
      final parts = key.split('|');
      return ref
          .watch(libraryRepositoryProvider)
          .category(
            parts[0],
            lang: c.lang,
            age: c.age,
            communityId: parts.length > 1 ? parts[1] : null,
          );
    }, retry: _noRetry);

final librarySearchProvider = FutureProvider.autoDispose
    .family<SearchResults, String>((ref, q) {
      final c = ref.watch(libraryContextProvider);
      return ref
          .watch(libraryRepositoryProvider)
          .search(q, lang: c.lang, age: c.age);
    }, retry: _noRetry);
