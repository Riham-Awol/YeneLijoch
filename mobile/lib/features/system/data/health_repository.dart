import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_client.dart';
import '../../../core/network/api_exception.dart';

class ApiHealth {
  const ApiHealth({required this.ok, required this.version});
  final bool ok;
  final String version;
}

class HealthRepository {
  HealthRepository(this._dio);
  final Dio _dio;

  /// GET /health
  Future<ApiHealth> check() async {
    try {
      final res = await _dio.get<Map<String, dynamic>>(
        '/health',
        options: Options(validateStatus: (s) => s == 200 || s == 503),
      );
      final data = res.data ?? const {};
      return ApiHealth(
        ok: data['status'] == 'ok',
        version: '${data['version'] ?? ''}',
      );
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }
}

final healthRepositoryProvider = Provider(
  (ref) => HealthRepository(ref.watch(dioProvider)),
);

/// No automatic retry: the welcome screen shows a "Try again" button instead.
final apiHealthProvider = FutureProvider.autoDispose<ApiHealth>(
  (ref) => ref.watch(healthRepositoryProvider).check(),
  retry: (retryCount, error) => null,
);
