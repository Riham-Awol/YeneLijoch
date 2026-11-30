// Live-API contract test for stories (needs `npm run db:seed` for the two sample stories).
import 'dart:io';

import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:little_ethiopia/features/auth/data/auth_interceptor.dart';
import 'package:little_ethiopia/features/auth/data/auth_repository.dart';
import 'package:little_ethiopia/features/auth/data/token_storage.dart';
import 'package:little_ethiopia/features/profiles/data/profiles_repository.dart';
import 'package:little_ethiopia/features/profiles/domain/child_profile.dart';
import 'package:little_ethiopia/features/stories/data/stories_repository.dart';

void main() {
  final baseUrl = Platform.environment['LE_API_BASE_URL'];
  final skip = baseUrl == null
      ? 'Set LE_API_BASE_URL to run against a live API'
      : null;

  test('library → reader → progress → bookmark → resume', () async {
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
    final s = await auth.register(
      fullName: 'Story Contract',
      email: 'stories.${DateTime.now().microsecondsSinceEpoch}@example.test',
      password: 'Selam2026safe',
      passwordConfirmation: 'Selam2026safe',
      consentVersion: await auth.consentVersion(),
      preferredLanguage: 'en',
    );
    await storage.saveTokens(s.tokens);
    final child = await ProfilesRepository(dio).create(
      const ChildProfileInput(
        nickname: 'Hana',
        avatarKey: 'lion',
        preferredLanguage: 'en',
        narrationMode: NarrationMode.auto,
        age: 6,
      ),
    );
    final repo = StoriesRepository(dio);

    final home = await repo.home(lang: 'en', age: 6);
    expect(
      home.featured.map((s) => s.slug),
      contains('flowers-for-the-new-year'),
    );
    final story = await repo.story('flowers-for-the-new-year', lang: 'en');
    expect(story.slides.length, 5);
    expect(story.narrationLanguages, containsAll(['en', 'am', 'om']));

    // the reviewed Amharic version is served as itself, with its own narration
    final am = await repo.story('flowers-for-the-new-year', lang: 'am');
    expect(am.card.isFallback, isFalse);
    expect(am.card.language, 'am');
    final track = am.slides.first.narration!;
    final audio = await Dio().get<List<int>>(
      track.url,
      options: Options(responseType: ResponseType.bytes),
    );
    expect(audio.headers.value('content-type'), 'audio/mpeg');
    expect(audio.data!.length, greaterThan(1000));
    expect(story.slides[2].dialogue.first.line, 'Abebayehosh!');
    expect(
      story.slides.first.illustration!.urlFor(1000),
      endsWith('w960.webp'),
    );

    // the illustration actually downloads
    final img = await Dio().get<List<int>>(
      story.slides.first.illustration!.urlFor(400),
      options: Options(responseType: ResponseType.bytes),
    );
    expect(img.headers.value('content-type'), 'image/webp');

    await repo.saveProgress(child.id, story.card.id, story.slides[2].id);
    expect((await repo.progress(child.id, story.card.id))!.slidePosition, 3);
    expect(
      (await repo.continueReading(
        child.id,
        lang: 'en',
      )).first.position.slidePosition,
      3,
    );
    await repo.bookmark(child.id, story.card.id, slideId: story.slides[1].id);
    expect(
      (await repo.bookmarks(child.id, lang: 'en')).single.slideId,
      story.slides[1].id,
    );
    final done = await repo.saveProgress(
      child.id,
      story.card.id,
      story.slides.last.id,
      completed: true,
    );
    expect(done.completed, isTrue);
  }, skip: skip);
}
