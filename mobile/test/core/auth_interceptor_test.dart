import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:little_ethiopia/features/auth/data/auth_interceptor.dart';
import 'package:little_ethiopia/features/auth/data/token_storage.dart';
import 'package:little_ethiopia/features/auth/domain/parent.dart';

/// Minimal fake server for Dio.
class FakeAdapter implements HttpClientAdapter {
  FakeAdapter(this.handler);
  final Future<(int, Object?)> Function(RequestOptions o) handler;
  final requests = <RequestOptions>[];

  @override
  Future<ResponseBody> fetch(
    RequestOptions o,
    Stream<Uint8List>? body,
    Future<void>? cancel,
  ) async {
    requests.add(o);
    final (status, data) = await handler(o);
    return ResponseBody.fromString(
      jsonEncode(data),
      status,
      headers: {
        Headers.contentTypeHeader: [Headers.jsonContentType],
      },
    );
  }

  @override
  void close({bool force = false}) {}
}

void main() {
  late InMemoryTokenStorage storage;
  late int expiredEvents;

  (Dio, FakeAdapter) build(
    Future<(int, Object?)> Function(RequestOptions o) handler,
  ) {
    final adapter = FakeAdapter(handler);
    final dio = Dio(BaseOptions(baseUrl: 'http://api.test'))
      ..httpClientAdapter = adapter;
    final refreshDio = Dio(BaseOptions(baseUrl: 'http://api.test'))
      ..httpClientAdapter = adapter;
    dio.interceptors.add(
      AuthInterceptor(
        storage: storage,
        refreshDio: refreshDio,
        retryDio: dio,
        onSessionExpired: () => expiredEvents++,
      ),
    );
    return (dio, adapter);
  }

  setUp(() {
    storage = InMemoryTokenStorage()
      ..tokens = const AuthTokens(
        accessToken: 'old-access',
        refreshToken: 'old-refresh',
      );
    expiredEvents = 0;
  });

  test('adds the bearer token, but not to endpoints marked skipAuth', () async {
    final (dio, adapter) = build((o) async => (200, {'ok': true}));
    await dio.get('/children');
    await dio.post('/auth/login', options: AuthInterceptor.skipAuth());
    expect(adapter.requests[0].headers['Authorization'], 'Bearer old-access');
    expect(adapter.requests[1].headers['Authorization'], isNull);
  });

  test(
    'refreshes once on 401, stores the rotated tokens and retries',
    () async {
      final (dio, adapter) = build((o) async {
        if (o.path == '/auth/refresh') {
          expect(o.data, {'refreshToken': 'old-refresh'});
          return (
            200,
            {
              'tokens': {
                'accessToken': 'new-access',
                'refreshToken': 'new-refresh',
              },
            },
          );
        }
        return o.headers['Authorization'] == 'Bearer new-access'
            ? (200, {'children': []})
            : (
                401,
                {
                  'error': {'code': 'TOKEN_EXPIRED'},
                },
              );
      });

      // Two parallel requests share ONE refresh call.
      final results = await Future.wait([
        dio.get('/children'),
        dio.get('/children/active'),
      ]);
      expect(results.every((r) => r.statusCode == 200), isTrue);
      expect(
        adapter.requests.where((r) => r.path == '/auth/refresh').length,
        1,
      );
      expect(storage.tokens?.accessToken, 'new-access');
      expect(storage.tokens?.refreshToken, 'new-refresh');
      expect(expiredEvents, 0);
    },
  );

  test(
    'clears tokens and reports an expired session when refresh is rejected',
    () async {
      final (dio, _) = build(
        (o) async => o.path == '/auth/refresh'
            ? (
                401,
                {
                  'error': {'code': 'INVALID_REFRESH_TOKEN'},
                },
              )
            : (
                401,
                {
                  'error': {'code': 'TOKEN_EXPIRED'},
                },
              ),
      );
      await expectLater(dio.get('/children'), throwsA(isA<DioException>()));
      expect(storage.tokens, isNull);
      expect(expiredEvents, 1);
    },
  );

  test(
    'keeps tokens when the refresh fails only because the network is down',
    () async {
      final (dio, _) = build((o) async {
        if (o.path == '/auth/refresh') {
          throw DioException.connectionError(
            requestOptions: o,
            reason: 'offline',
          );
        }
        return (
          401,
          {
            'error': {'code': 'TOKEN_EXPIRED'},
          },
        );
      });
      await expectLater(dio.get('/children'), throwsA(isA<DioException>()));
      expect(storage.tokens?.refreshToken, 'old-refresh');
      expect(expiredEvents, 0);
    },
  );
}
