// Live-API contract test for the cultural library (needs the development seed: npm run db:seed).
//   LE_API_BASE_URL=http://localhost:4000/api/v1 flutter test test/integration
import 'dart:io';

import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:little_ethiopia/features/auth/data/auth_interceptor.dart';
import 'package:little_ethiopia/features/auth/data/auth_repository.dart';
import 'package:little_ethiopia/features/auth/data/token_storage.dart';
import 'package:little_ethiopia/features/library/data/library_repository.dart';

void main() {
  final baseUrl = Platform.environment['LE_API_BASE_URL'];
  final skip = baseUrl == null
      ? 'Set LE_API_BASE_URL to run against a live API'
      : null;

  test('reads the seeded library in all three languages', () async {
    final storage = InMemoryTokenStorage();
    final options = BaseOptions(baseUrl: baseUrl!);
    final dio = Dio(options)
      ..interceptors.add(
        AuthInterceptor(
          storage: storage,
          refreshDio: Dio(options),
          retryDio: Dio(options),
          onSessionExpired: () {},
        ),
      );
    final auth = AuthRepository(dio);
    final session = await auth.register(
      fullName: 'Library Contract',
      email: 'library.${DateTime.now().microsecondsSinceEpoch}@example.test',
      password: 'Selam2026safe',
      passwordConfirmation: 'Selam2026safe',
      consentVersion: await auth.consentVersion(),
      preferredLanguage: 'en',
    );
    await storage.saveTokens(session.tokens);
    final lib = LibraryRepository(dio);

    final en = await lib.explore(lang: 'en', age: 6);
    expect(
      en.communities.map((c) => c.slug),
      containsAll(['oromo', 'amhara', 'tigrayan', 'somali', 'sidama']),
    );
    expect(en.categories.length, 14);
    expect(en.communities.every((c) => c.isSample && c.isPlaceholder), isTrue);

    final am = await lib.explore(lang: 'am');
    expect(am.communities.firstWhere((c) => c.slug == 'oromo').name, 'ኦሮሞ');
    final om = await lib.community('sidama', lang: 'om');
    expect(om.card.name, 'Sidaamaa');
    expect(om.facts.first.title, 'Fichee-Cambalaallaa');
    expect(om.regions.first.locations.first.name, 'Hawaasaa');

    final young = await lib.community('oromo', lang: 'en', age: 4);
    expect(young.facts.map((f) => f.title), [
      'Writing Afaan Oromoo',
    ]); // Gadaa is for 6+

    final results = await lib.search('Lalibela', lang: 'en');
    expect(results.facts.first.title, 'The churches of Lalibela');
    expect(results.facts.first.sources.first.url, contains('whc.unesco.org'));
  }, skip: skip);
}
