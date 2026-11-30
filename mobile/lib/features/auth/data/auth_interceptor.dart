import 'dart:async';

import 'package:dio/dio.dart';

import '../domain/parent.dart';
import 'token_storage.dart';

/// Adds the access token to every request. When the API answers 401, it refreshes
/// the tokens once (single-flight, so parallel requests share one refresh) and retries.
/// If refreshing fails, tokens are cleared and [onSessionExpired] fires.
class AuthInterceptor extends Interceptor {
  AuthInterceptor({
    required this.storage,
    required this.refreshDio,
    required this.retryDio,
    required this.onSessionExpired,
  });

  final TokenStorage storage;

  /// Plain Dio (no interceptors) used only for POST /auth/refresh.
  final Dio refreshDio;

  /// The main Dio, used to replay the original request.
  final Dio retryDio;
  final void Function() onSessionExpired;

  Completer<AuthTokens?>? _refreshing;

  static const _skip = 'skipAuth';
  static Options skipAuth() => Options(extra: {_skip: true});

  @override
  Future<void> onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    if (options.extra[_skip] != true) {
      final tokens = await storage.readTokens();
      if (tokens != null) {
        options.headers['Authorization'] = 'Bearer ${tokens.accessToken}';
      }
    }
    handler.next(options);
  }

  @override
  Future<void> onError(
    DioException err,
    ErrorInterceptorHandler handler,
  ) async {
    final req = err.requestOptions;
    final unauthorized = err.response?.statusCode == 401;
    if (!unauthorized ||
        req.extra[_skip] == true ||
        req.extra['retried'] == true) {
      return handler.next(err);
    }

    final current = await storage.readTokens();
    if (current == null) return handler.next(err);

    final fresh = await _refresh(current);
    if (fresh == null) return handler.next(err);

    try {
      req.extra['retried'] = true;
      req.headers['Authorization'] = 'Bearer ${fresh.accessToken}';
      handler.resolve(await retryDio.fetch(req));
    } on DioException catch (e) {
      handler.next(e);
    }
  }

  Future<AuthTokens?> _refresh(AuthTokens current) {
    if (_refreshing != null) return _refreshing!.future;
    final completer = _refreshing = Completer<AuthTokens?>();
    () async {
      try {
        final res = await refreshDio.post<Map<String, dynamic>>(
          '/auth/refresh',
          data: {'refreshToken': current.refreshToken},
        );
        final tokens = AuthTokens.fromJson(
          res.data!['tokens'] as Map<String, dynamic>,
        );
        await storage.saveTokens(tokens);
        completer.complete(tokens);
      } catch (e) {
        final isAuthFailure =
            e is DioException &&
            (e.response?.statusCode == 401 || e.response?.statusCode == 422);
        if (isAuthFailure) {
          await storage.clear();
          onSessionExpired();
        }
        completer.complete(null);
      } finally {
        _refreshing = null;
      }
    }();
    return completer.future;
  }
}
