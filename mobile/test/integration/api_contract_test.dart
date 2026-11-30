// Runs the app's real data layer against a running backend.
//   Start the backend, then:  LE_API_BASE_URL=http://localhost:4000/api/v1 flutter test test/integration
// Skipped automatically when LE_API_BASE_URL is not set (e.g. in CI's Flutter job).
import 'dart:io';

import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:little_ethiopia/core/network/api_exception.dart';
import 'package:little_ethiopia/features/auth/data/auth_interceptor.dart';
import 'package:little_ethiopia/features/auth/data/auth_repository.dart';
import 'package:little_ethiopia/features/auth/data/token_storage.dart';
import 'package:little_ethiopia/features/auth/domain/parent.dart';
import 'package:little_ethiopia/features/profiles/data/profiles_repository.dart';
import 'package:little_ethiopia/features/profiles/domain/child_profile.dart';

void main() {
  final baseUrl = Platform.environment['LE_API_BASE_URL'];
  final skip = baseUrl == null
      ? 'Set LE_API_BASE_URL to run against a live API'
      : null;

  late InMemoryTokenStorage storage;
  late AuthRepository auth;
  late ProfilesRepository profiles;
  var expired = 0;

  setUp(() {
    storage = InMemoryTokenStorage();
    final options = BaseOptions(baseUrl: baseUrl ?? 'http://unused');
    final dio = Dio(options);
    dio.interceptors.add(
      AuthInterceptor(
        storage: storage,
        refreshDio: Dio(options),
        retryDio: dio,
        onSessionExpired: () => expired++,
      ),
    );
    auth = AuthRepository(dio);
    profiles = ProfilesRepository(dio);
  });

  test('register → profiles CRUD → token refresh → logout', () async {
    final email =
        'contract.${DateTime.now().microsecondsSinceEpoch}@example.test';
    final version = await auth.consentVersion();
    final session = await auth.register(
      fullName: 'Contract Test',
      email: email,
      password: 'Selam2026safe',
      passwordConfirmation: 'Selam2026safe',
      consentVersion: version,
      preferredLanguage: 'om',
    );
    expect(session.parent.email, email);
    expect(session.parent.preferredLanguage, 'om');
    await storage.saveTokens(session.tokens);

    final hana = await profiles.create(
      const ChildProfileInput(
        nickname: 'ሀና',
        avatarKey: 'gelada',
        preferredLanguage: 'am',
        narrationMode: NarrationMode.onTap,
        age: 6,
      ),
    );
    expect(hana.age, 6);
    final dawit = await profiles.create(
      ChildProfileInput(
        nickname: 'Dawit',
        avatarKey: 'walia',
        preferredLanguage: 'om',
        narrationMode: NarrationMode.auto,
        dateOfBirth: DateTime(DateTime.now().year - 8, 1, 2),
      ),
    );
    expect(dawit.age, 8);
    expect(dawit.birthMonth, 1);
    expect((await profiles.list()).map((c) => c.nickname), ['ሀና', 'Dawit']);

    expect((await profiles.activate(dawit.id)).id, dawit.id);
    expect((await profiles.active())?.id, dawit.id);

    final updated = await profiles.update(
      hana.id,
      const ChildProfileInput(
        nickname: 'Hanni',
        avatarKey: 'sun',
        preferredLanguage: 'en',
        narrationMode: NarrationMode.off,
        age: 7,
      ),
    );
    expect(updated.nickname, 'Hanni');

    // Corrupt the access token: the interceptor must refresh transparently and rotate the refresh token.
    final before = storage.tokens!;
    storage.tokens = AuthTokens(
      accessToken: 'garbage',
      refreshToken: before.refreshToken,
    );
    expect((await profiles.list()).length, 2);
    expect(storage.tokens!.refreshToken, isNot(before.refreshToken));
    expect(expired, 0);

    await profiles.delete(hana.id);
    expect((await profiles.list()).map((c) => c.id), [dawit.id]);

    await auth.logout(storage.tokens!.refreshToken);
    await expectLater(
      auth.me(),
      throwsA(isA<ApiException>().having((e) => e.statusCode, 'status', 401)),
    );
  }, skip: skip);

  test('maps API errors to ApiException codes', () async {
    await expectLater(
      auth.login(email: 'nobody@example.test', password: 'Wrong-password1'),
      throwsA(
        isA<ApiException>().having(
          (e) => e.code,
          'code',
          'INVALID_CREDENTIALS',
        ),
      ),
    );
    await expectLater(
      auth.register(
        fullName: 'X',
        email: 'bad',
        password: 'short',
        passwordConfirmation: 'short',
        consentVersion: '1.0',
        preferredLanguage: 'en',
      ),
      throwsA(
        isA<ApiException>().having(
          (e) => e.fieldErrors.keys,
          'fields',
          containsAll(['email', 'password']),
        ),
      ),
    );
  }, skip: skip);
}
