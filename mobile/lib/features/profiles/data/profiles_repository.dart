import 'package:dio/dio.dart';

import '../../../core/network/api_exception.dart';
import '../domain/child_profile.dart';

/// Talks to /api/v1/children. Ownership is enforced by the server.
class ProfilesRepository {
  ProfilesRepository(this._dio);
  final Dio _dio;

  Future<T> _call<T>(Future<T> Function() f) async {
    try {
      return await f();
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }

  ChildProfile _child(Map<String, dynamic>? data) =>
      ChildProfile.fromJson(data!['child'] as Map<String, dynamic>);

  Future<List<ChildProfile>> list() => _call(() async {
    final res = await _dio.get<Map<String, dynamic>>('/children');
    return (res.data!['children'] as List)
        .map((j) => ChildProfile.fromJson(j as Map<String, dynamic>))
        .toList();
  });

  Future<ChildProfile> create(ChildProfileInput input) => _call(
    () async => _child(
      (await _dio.post<Map<String, dynamic>>(
        '/children',
        data: input.toJson(),
      )).data,
    ),
  );

  Future<ChildProfile> update(String id, ChildProfileInput input) => _call(
    () async => _child(
      (await _dio.patch<Map<String, dynamic>>(
        '/children/$id',
        data: input.toJson(),
      )).data,
    ),
  );

  Future<void> delete(String id) =>
      _call(() async => _dio.delete<void>('/children/$id'));

  Future<ChildProfile> activate(String id) => _call(
    () async => _child(
      (await _dio.post<Map<String, dynamic>>('/children/$id/activate')).data,
    ),
  );

  Future<ChildProfile?> active() => _call(() async {
    final res = await _dio.get<Map<String, dynamic>>('/children/active');
    final c = res.data!['child'];
    return c == null ? null : ChildProfile.fromJson(c as Map<String, dynamic>);
  });

  Future<void> clearActive() =>
      _call(() async => _dio.delete<void>('/children/active'));
}
