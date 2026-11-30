import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart' show Size;
import 'package:flutter_test/flutter_test.dart';
import 'package:little_ethiopia/app/app.dart';
import 'package:little_ethiopia/core/l10n/locale_controller.dart';
import 'package:little_ethiopia/core/network/api_client.dart';
import 'package:little_ethiopia/features/auth/application/auth_controller.dart';
import 'package:little_ethiopia/features/auth/data/token_storage.dart';
import 'package:little_ethiopia/features/profiles/application/profiles_controller.dart';
import 'package:little_ethiopia/features/library/application/library_providers.dart';
import 'package:little_ethiopia/features/stories/application/stories_providers.dart';
import 'package:little_ethiopia/features/stories/presentation/widgets/story_image.dart';
import 'package:little_ethiopia/features/system/data/health_repository.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'fakes.dart';
import 'fake_library.dart';
import 'fake_stories.dart';
import 'fake_narration.dart';

import 'package:little_ethiopia/features/narration/narration_player.dart';

class FakeHealthRepository implements HealthRepository {
  FakeHealthRepository({this.ok = true, this.fail = false});
  final bool ok;
  final bool fail;
  @override
  Future<ApiHealth> check() async {
    if (fail) throw Exception('offline');
    return ApiHealth(ok: ok, version: 'test');
  }
}

class TestApp {
  TestApp(
    this.container,
    this.prefs,
    this.storage,
    this.auth,
    this.profiles,
    this.library,
    this.stories,
    this.player,
  );
  final ProviderContainer container;
  final SharedPreferences prefs;
  final InMemoryTokenStorage storage;
  final FakeAuthRepository auth;
  final FakeProfilesRepository profiles;
  final FakeLibraryRepository library;
  final FakeStoriesRepository stories;
  final FakeNarrationPlayer player;
}

/// Pumps the full app with in-memory storage and fake API repositories.
Future<TestApp> pumpApp(
  WidgetTester tester, {
  Map<String, Object> prefs = const {},
  HealthRepository? health,
  FakeAuthRepository? auth,
  FakeProfilesRepository? profiles,
  bool signedIn = false,
  FakeLibraryRepository? library,
  FakeStoriesRepository? stories,
}) async {
  storyImagesUseNetwork = false;
  tester.view.physicalSize = const Size(1080, 2400);
  tester.view.devicePixelRatio = 2.5;
  addTearDown(tester.view.reset);

  SharedPreferences.setMockInitialValues(prefs);
  final instance = await SharedPreferences.getInstance();
  final storage = InMemoryTokenStorage();
  if (signedIn) storage.tokens = testTokens;
  final fakeAuth = auth ?? FakeAuthRepository();
  final fakeProfiles = profiles ?? FakeProfilesRepository();
  final fakeLibrary = library ?? FakeLibraryRepository();
  final fakeStories = stories ?? FakeStoriesRepository();
  final player = FakeNarrationPlayer();

  final container = ProviderContainer(
    overrides: [
      sharedPreferencesProvider.overrideWithValue(instance),
      tokenStorageProvider.overrideWithValue(storage),
      healthRepositoryProvider.overrideWithValue(
        health ?? FakeHealthRepository(),
      ),
      authRepositoryProvider.overrideWithValue(fakeAuth),
      profilesRepositoryProvider.overrideWithValue(fakeProfiles),
      libraryRepositoryProvider.overrideWithValue(fakeLibrary),
      storiesRepositoryProvider.overrideWithValue(fakeStories),
      narrationPlayerFactoryProvider.overrideWithValue(() => player),
    ],
  );
  addTearDown(container.dispose);

  await tester.pumpWidget(
    UncontrolledProviderScope(
      container: container,
      child: const LittleEthiopiaApp(),
    ),
  );
  await tester.pumpAndSettle();
  return TestApp(
    container,
    instance,
    storage,
    fakeAuth,
    fakeProfiles,
    fakeLibrary,
    fakeStories,
    player,
  );
}
