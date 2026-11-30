import 'package:dio/dio.dart';

import '../../../core/network/api_exception.dart';
import '../domain/parent.dart';
import 'auth_interceptor.dart';

/// Talks to /api/v1/auth. Every method throws [ApiException] on failure.
class AuthRepository {
  AuthRepository(this._dio);
  final Dio _dio;

  Future<T> _call<T>(Future<T> Function() f) async {
    try {
      return await f();
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }

  AuthSession _session(Map<String, dynamic> data) => AuthSession(
    Parent.fromJson(data['parent'] as Map<String, dynamic>),
    AuthTokens.fromJson(data['tokens'] as Map<String, dynamic>),
  );

  Future<AuthSession> register({
    required String fullName,
    required String email,
    required String password,
    required String passwordConfirmation,
    required String consentVersion,
    required String preferredLanguage,
  }) => _call(() async {
    final res = await _dio.post<Map<String, dynamic>>(
      '/auth/register',
      options: AuthInterceptor.skipAuth(),
      data: {
        'fullName': fullName,
        'email': email,
        'password': password,
        'passwordConfirmation': passwordConfirmation,
        'acceptedPrivacyPolicy': true,
        'consentVersion': consentVersion,
        'preferredLanguage': preferredLanguage,
      },
    );
    return _session(res.data!);
  });

  Future<AuthSession> login({
    required String email,
    required String password,
  }) => _call(() async {
    final res = await _dio.post<Map<String, dynamic>>(
      '/auth/login',
      options: AuthInterceptor.skipAuth(),
      data: {'email': email, 'password': password},
    );
    return _session(res.data!);
  });

  Future<Parent> me() => _call(() async {
    final res = await _dio.get<Map<String, dynamic>>('/auth/me');
    return Parent.fromJson(res.data!['parent'] as Map<String, dynamic>);
  });

  /// Revokes this device's session on the server. Uses the refresh token so it also works when the access token expired.
  Future<void> logout(String refreshToken) => _call(() async {
    await _dio.post<void>(
      '/auth/logout',
      options: AuthInterceptor.skipAuth(),
      data: {'refreshToken': refreshToken},
    );
  });

  Future<String> consentVersion() => _call(() async {
    final res = await _dio.get<Map<String, dynamic>>(
      '/auth/consent',
      options: AuthInterceptor.skipAuth(),
    );
    return res.data!['consentVersion'] as String;
  });

  Future<void> forgotPassword(String email) => _call(() async {
    await _dio.post<void>(
      '/auth/forgot-password',
      options: AuthInterceptor.skipAuth(),
      data: {'email': email},
    );
  });

  Future<void> resetPassword({
    required String email,
    required String code,
    required String password,
    required String passwordConfirmation,
  }) => _call(() async {
    await _dio.post<void>(
      '/auth/reset-password',
      options: AuthInterceptor.skipAuth(),
      data: {
        'email': email,
        'code': code,
        'password': password,
        'passwordConfirmation': passwordConfirmation,
      },
    );
  });
}
