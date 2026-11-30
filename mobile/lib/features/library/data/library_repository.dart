import 'package:dio/dio.dart';

import '../../../core/network/api_exception.dart';
import '../domain/library_models.dart';

/// Reads the published cultural library (/api/v1/library). The API only returns published content.
class LibraryRepository {
  LibraryRepository(this._dio);
  final Dio _dio;

  Future<Map<String, dynamic>> _get(
    String path,
    Map<String, Object?> query,
  ) async {
    try {
      final res = await _dio.get<Map<String, dynamic>>(
        path,
        queryParameters: {
          for (final e in query.entries)
            if (e.value != null) e.key: e.value,
        },
      );
      return res.data!;
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }

  List<T> _list<T>(Object? raw, T Function(Map<String, dynamic>) f) => [
    for (final x in (raw as List? ?? const [])) f(x as Map<String, dynamic>),
  ];

  Future<ExploreData> explore({required String lang, int? age}) async {
    final d = await _get('/library/explore', {'lang': lang, 'age': age});
    return ExploreData(
      communities: _list(d['communities'], CommunityCard.fromJson),
      categories: _list(d['categories'], CategoryCard.fromJson),
      regions: _list(d['regions'], RegionRef.fromJson),
    );
  }

  Future<List<CommunityCard>> communities({
    required String lang,
    String? q,
    String? regionId,
    String? categoryId,
  }) async {
    final d = await _get('/library/communities', {
      'lang': lang,
      'q': q,
      'regionId': regionId,
      'categoryId': categoryId,
      'pageSize': 100,
    });
    return _list(d['items'], CommunityCard.fromJson);
  }

  Future<CommunityDetail> community(
    String slug, {
    required String lang,
    int? age,
  }) async {
    final d = await _get('/library/communities/$slug', {
      'lang': lang,
      'age': age,
    });
    final c = d['community'] as Map<String, dynamic>;
    return CommunityDetail(
      card: CommunityCard.fromJson(c),
      overview: c['overview'] as String?,
      greeting: c['greeting'] as String?,
      regions: _list(c['regions'], RegionRef.fromJson),
      categories: _list(c['categories'], CategoryCard.fromJson),
      facts: _list(d['facts'], CulturalFactCard.fromJson),
      related: _list(d['related'], CommunityCard.fromJson),
    );
  }

  Future<List<CategoryCard>> categories({
    required String lang,
    int? age,
  }) async => _list(
    (await _get('/library/categories', {
      'lang': lang,
      'age': age,
    }))['categories'],
    CategoryCard.fromJson,
  );

  Future<CategoryDetail> category(
    String slug, {
    required String lang,
    int? age,
    String? communityId,
  }) async {
    final d = await _get('/library/categories/$slug', {
      'lang': lang,
      'age': age,
      'communityId': communityId,
    });
    return CategoryDetail(
      category: CategoryCard.fromJson(d['category'] as Map<String, dynamic>),
      facts: _list(d['facts'], CulturalFactCard.fromJson),
      communities: _list(d['communities'], CommunityCard.fromJson),
    );
  }

  Future<SearchResults> search(
    String q, {
    required String lang,
    int? age,
  }) async {
    final d = await _get('/library/search', {'q': q, 'lang': lang, 'age': age});
    return SearchResults(
      communities: _list(d['communities'], CommunityCard.fromJson),
      facts: _list(d['facts'], CulturalFactCard.fromJson),
      categories: _list(d['categories'], CategoryCard.fromJson),
    );
  }
}
