import 'dart:async';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../features/auth/data/auth_interceptor.dart';
import '../../features/auth/data/token_storage.dart';
import '../config/app_config.dart';

final appConfigProvider = Provider<AppConfig>(
  (ref) => AppConfig.fromEnvironment(),
);

/// Secure storage for tokens (overridden in tests).
final tokenStorageProvider = Provider<TokenStorage>(
  (ref) => SecureTokenStorage(),
);

/// Fires when the refresh token is rejected, so the app can return to the sign-in screen.
final sessionExpiredEventsProvider = Provider<StreamController<void>>((ref) {
  final c = StreamController<void>.broadcast();
  ref.onDispose(c.close);
  return c;
});

BaseOptions _options(AppConfig config) => BaseOptions(
  baseUrl: config.apiBaseUrl,
  connectTimeout: const Duration(seconds: 10),
  receiveTimeout: const Duration(seconds: 20),
  headers: {'Accept': 'application/json'},
);

/// The single HTTP client used to talk to the Little Ethiopia API.
/// The app never talks to the database directly.
final dioProvider = Provider<Dio>((ref) {
  final config = ref.watch(appConfigProvider);
  final dio = Dio(_options(config));
  final events = ref.watch(sessionExpiredEventsProvider);
  dio.interceptors.add(
    AuthInterceptor(
      storage: ref.watch(tokenStorageProvider),
      refreshDio: Dio(_options(config)),
      retryDio: dio,
      onSessionExpired: () => events.add(null),
    ),
  );
  return dio;
});
