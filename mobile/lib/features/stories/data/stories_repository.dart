import 'package:dio/dio.dart';

import '../../../core/network/api_exception.dart';
import '../domain/story_models.dart';

/// /api/v1/stories (published stories) and /api/v1/children/:id/{reading,bookmarks}.
class StoriesRepository {
  StoriesRepository(this._dio);
  final Dio _dio;

  Future<T> _call<T>(Future<T> Function() f) async {
    try {
      return await f();
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }

  List<StoryCard> _cards(Object? raw) => [
    for (final x in (raw as List? ?? const []))
      StoryCard.fromJson(x as Map<String, dynamic>),
  ];

  Future<StoryHome> home({required String lang, int? age}) => _call(() async {
    final d = (await _dio.get<Map<String, dynamic>>(
      '/stories/home',
      queryParameters: {'lang': lang, 'age': ?age},
    )).data!;
    return StoryHome(
      featured: _cards(d['featured']),
      newest: _cards(d['newest']),
      collections: [
        for (final c in (d['collections'] as List? ?? const []))
          StoryCollection(
            type: (c as Map)['type'] as String,
            id: c['id'] as String,
            title: (c['title'] ?? '') as String,
            colorHex: c['colorHex'] as String?,
            stories: _cards(c['stories']),
          ),
      ],
    );
  });

  Future<List<StoryCard>> search({
    required String lang,
    int? age,
    String? q,
    String? categoryId,
    String? communityId,
  }) => _call(() async {
    final d = (await _dio.get<Map<String, dynamic>>(
      '/stories',
      queryParameters: {
        'lang': lang,
        'age': ?age,
        'q': ?q,
        'categoryId': ?categoryId,
        'communityId': ?communityId,
        'pageSize': 100,
      },
    )).data!;
    return _cards(d['items']);
  });

  Future<StoryDetail> story(String key, {required String lang}) =>
      _call(() async {
        final d = (await _dio.get<Map<String, dynamic>>(
          '/stories/$key',
          queryParameters: {'lang': lang},
        )).data!;
        return StoryDetail.fromJson(d['story'] as Map<String, dynamic>);
      });

  Future<List<ContinueItem>> continueReading(
    String childId, {
    required String lang,
  }) => _call(() async {
    final d = (await _dio.get<Map<String, dynamic>>(
      '/children/$childId/reading',
      queryParameters: {'lang': lang},
    )).data!;
    return [
      for (final x in (d['items'] as List))
        ContinueItem(
          StoryCard.fromJson((x as Map)['story'] as Map<String, dynamic>),
          ReadingPosition.fromJson(x.cast<String, dynamic>()),
        ),
    ];
  });

  Future<ReadingPosition?> progress(String childId, String storyId) =>
      _call(() async {
        final d = (await _dio.get<Map<String, dynamic>>(
          '/children/$childId/reading/$storyId',
        )).data!;
        return d['progress'] == null
            ? null
            : ReadingPosition.fromJson(d['progress'] as Map<String, dynamic>);
      });

  Future<ReadingPosition> saveProgress(
    String childId,
    String storyId,
    String slideId, {
    bool completed = false,
  }) => _call(() async {
    final d = (await _dio.put<Map<String, dynamic>>(
      '/children/$childId/reading/$storyId',
      data: {'slideId': slideId, 'completed': ?(completed ? true : null)},
    )).data!;
    return ReadingPosition.fromJson(d['progress'] as Map<String, dynamic>);
  });

  Future<List<BookmarkItem>> bookmarks(
    String childId, {
    required String lang,
  }) => _call(() async {
    final d = (await _dio.get<Map<String, dynamic>>(
      '/children/$childId/bookmarks',
      queryParameters: {'lang': lang},
    )).data!;
    return [
      for (final x in (d['items'] as List))
        BookmarkItem(
          StoryCard.fromJson((x as Map)['story'] as Map<String, dynamic>),
          x['slideId'] as String?,
        ),
    ];
  });

  Future<void> bookmark(String childId, String storyId, {String? slideId}) =>
      _call(() async {
        await _dio.put<void>(
          '/children/$childId/bookmarks/$storyId',
          data: {'slideId': slideId},
        );
      });

  Future<void> removeBookmark(String childId, String storyId) =>
      _call(() async {
        await _dio.delete<void>('/children/$childId/bookmarks/$storyId');
      });
}
