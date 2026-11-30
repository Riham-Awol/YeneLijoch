import 'package:flutter_test/flutter_test.dart';
import 'package:little_ethiopia/features/profiles/domain/child_profile.dart';
import 'package:material_ui/material_ui.dart';

import '../helpers/fakes.dart';
import '../helpers/pump_app.dart';

Future<void> tap(WidgetTester tester, Finder f) async {
  await tester.ensureVisible(f.first);
  await tester.tap(f.first);
  await tester.pumpAndSettle();
}

ChildProfile childWith(NarrationMode mode) => ChildProfile(
  id: 'c1',
  nickname: 'Hana',
  age: 6,
  avatarKey: 'lion',
  preferredLanguage: 'en',
  narrationMode: mode,
);

Future<TestApp> openReader(WidgetTester tester, NarrationMode mode) async {
  final app = await pumpApp(
    tester,
    signedIn: true,
    profiles: FakeProfilesRepository([childWith(mode)]),
  );
  await tap(tester, find.byKey(const ValueKey('profile-c1')));
  await tap(tester, find.byKey(const ValueKey('open-stories')));
  await tap(
    tester,
    find.byKey(const ValueKey('featured-flowers-for-the-new-year')),
  );
  await tap(tester, find.byKey(const ValueKey('read-button')));
  return app;
}

void main() {
  testWidgets(
    'automatic narration plays each page as it opens; navigation stays manual',
    (tester) async {
      final app = await openReader(tester, NarrationMode.auto);
      expect(
        app.player.calls,
        containsAllInOrder(['load:http://x/en/1.mp3', 'speed:1.0', 'play']),
      );
      expect(find.text('1 / 5'), findsOneWidget); // no auto page turning
      await tap(tester, find.byKey(const ValueKey('reader-next')));
      expect(
        app.player.calls,
        containsAllInOrder(['stop', 'load:http://x/en/2.mp3', 'play']),
      );
    },
  );

  testWidgets(
    '"read when my child taps" waits for the listen button; replay and speed work',
    (tester) async {
      final app = await openReader(tester, NarrationMode.onTap);
      expect(app.player.calls, contains('load:http://x/en/1.mp3'));
      expect(app.player.calls, isNot(contains('play')));
      await tap(tester, find.byKey(const ValueKey('narration-play')));
      expect(app.player.calls.last, 'play');
      expect(find.byTooltip('Pause reading aloud'), findsOneWidget);
      await tap(tester, find.byKey(const ValueKey('narration-play')));
      expect(app.player.calls.last, 'pause');
      await tap(tester, find.byKey(const ValueKey('narration-replay')));
      expect(app.player.calls.last, 'replay');
      await tap(tester, find.byKey(const ValueKey('narration-speed')));
      expect(app.player.calls.last, 'speed:1.25');
      await tap(tester, find.byKey(const ValueKey('narration-speed')));
      expect(app.player.calls.last, 'speed:0.75');
    },
  );

  testWidgets('pausing the story pauses the narration', (tester) async {
    final app = await openReader(tester, NarrationMode.auto);
    await tap(tester, find.byKey(const ValueKey('reader-pause')));
    expect(app.player.calls.last, 'pause');
    await tap(tester, find.byKey(const ValueKey('reader-resume')));
    expect(app.player.calls.last, 'play');
  });

  testWidgets('"no narration" hides the audio controls', (tester) async {
    final app = await openReader(tester, NarrationMode.off);
    expect(find.byKey(const ValueKey('narration-play')), findsNothing);
    expect(app.player.calls, isNot(contains('play')));
  });

  testWidgets(
    'switching story language reloads text and narration on the same page',
    (tester) async {
      final app = await openReader(tester, NarrationMode.onTap);
      await tap(tester, find.byKey(const ValueKey('reader-next')));
      expect(find.text('Page 2 text'), findsOneWidget);
      await tap(tester, find.byKey(const ValueKey('reader-language')));
      await tap(tester, find.byKey(const ValueKey('reader-lang-am')));
      expect(find.text('ገጽ 2'), findsOneWidget);
      expect(find.text('2 / 5'), findsOneWidget);
      expect(app.player.calls, contains('load:http://x/am/2.mp3'));
    },
  );

  testWidgets('highlights words only when the narration has timing data', (
    tester,
  ) async {
    final app = await openReader(tester, NarrationMode.onTap);
    expect(
      find.byKey(const ValueKey('slide-text')),
      findsOneWidget,
    ); // nothing playing yet
    await tap(tester, find.byKey(const ValueKey('narration-play')));
    app.player.emitPosition(1200); // "1" of "Page 1 text" is being spoken
    await tester.pump();
    expect(
      find.byKey(const ValueKey('slide-text-highlighted')),
      findsOneWidget,
    );
    final rich = tester.widget<Text>(
      find.byKey(const ValueKey('slide-text-highlighted')),
    );
    expect((rich.textSpan! as TextSpan).children![1].toPlainText(), '1');

    // page 2 has no timings: plain text even while playing
    await tap(tester, find.byKey(const ValueKey('reader-next')));
    app.player.emitPosition(500);
    await tester.pumpAndSettle();
    expect(find.byKey(const ValueKey('slide-text-highlighted')), findsNothing);
  });

  testWidgets('parents can switch the app language from profile selection', (
    tester,
  ) async {
    final app = await pumpApp(
      tester,
      signedIn: true,
      profiles: FakeProfilesRepository([hana]),
    );
    await tap(tester, find.byKey(const ValueKey('app-language')));
    await tap(tester, find.byKey(const ValueKey('lang-om')));
    expect(find.text('Har\'a eenyutu dubbisa?'), findsOneWidget);
    expect(app.prefs.getString('app.language'), 'om');
  });
}
