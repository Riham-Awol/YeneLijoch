import 'package:flutter_test/flutter_test.dart';
import 'package:little_ethiopia/features/stories/domain/story_models.dart';
import 'package:material_ui/material_ui.dart';

import '../helpers/fake_stories.dart';
import '../helpers/fakes.dart';
import '../helpers/pump_app.dart';

Future<void> tap(WidgetTester tester, Finder f) async {
  await tester.ensureVisible(f.first);
  await tester.tap(f.first);
  await tester.pumpAndSettle();
}

Future<TestApp> openStories(
  WidgetTester tester, {
  FakeStoriesRepository? stories,
}) async {
  final app = await pumpApp(
    tester,
    signedIn: true,
    profiles: FakeProfilesRepository([hana]),
    stories: stories,
  );
  await tap(tester, find.byKey(const ValueKey('profile-c1')));
  await tap(tester, find.byKey(const ValueKey('open-stories')));
  return app;
}

String pageLabel(WidgetTester tester) =>
    (tester.widget(find.byKey(const ValueKey('page-indicator'))) as Text).data!;

void main() {
  testWidgets('library shows featured stories, new stories and collections', (
    tester,
  ) async {
    await openStories(tester);
    expect(find.text('Featured'), findsOneWidget);
    expect(
      find.byKey(const ValueKey('featured-flowers-for-the-new-year')),
      findsOneWidget,
    );
    expect(find.text('New stories'), findsOneWidget);
    expect(find.text('Festivals and celebrations'), findsOneWidget);
    expect(find.text('Continue reading'), findsNothing); // nothing started yet
  });

  testWidgets(
    'story details show ages, objectives, characters and a favourite toggle',
    (tester) async {
      final app = await openStories(tester);
      await tap(
        tester,
        find.byKey(const ValueKey('story-grandmas-coffee-ceremony')),
      );
      expect(find.text('Ages 3–8'), findsOneWidget);
      expect(find.text('5 pages'), findsOneWidget);
      expect(find.text("What you'll learn"), findsOneWidget);
      expect(find.text('Hana'), findsOneWidget);
      expect(find.text('Read'), findsOneWidget);
      await tap(tester, find.byKey(const ValueKey('favorite-toggle')));
      expect(app.stories.bookmarkCalls, ['add:story']);
      expect(find.byTooltip('Remove from my favourites'), findsOneWidget);
    },
  );

  testWidgets(
    'reads with buttons and swipes, shows dialogue and fact pop-ups, saves progress and finishes',
    (tester) async {
      final app = await openStories(tester);
      await tap(
        tester,
        find.byKey(const ValueKey('featured-flowers-for-the-new-year')),
      );
      await tap(tester, find.byKey(const ValueKey('read-button')));
      expect(pageLabel(tester), '1 / 5');
      expect(find.text('ገጽ 1', findRichText: true), findsOneWidget);
      expect(app.stories.saved, ['sl1']);

      await tap(tester, find.byKey(const ValueKey('reader-next')));
      expect(pageLabel(tester), '2 / 5');
      await tester.pump(const Duration(milliseconds: 700)); // debounced save
      expect(app.stories.saved.last, 'sl2');

      // cultural fact pop-up
      await tap(tester, find.byKey(const ValueKey('fact-sl2')));
      expect(find.text('Amharic uses Fidel.'), findsOneWidget);
      expect(find.textContaining('still being reviewed'), findsOneWidget);
      await tap(tester, find.text('Done'));

      // swipe to the next page
      await tester.drag(
        find.byKey(const ValueKey('story-pages')),
        const Offset(-500, 0),
      );
      await tester.pumpAndSettle();
      expect(pageLabel(tester), '3 / 5');
      expect(find.text('“Abebayehosh!”'), findsOneWidget);

      // previous button
      await tap(tester, find.byKey(const ValueKey('reader-prev')));
      expect(pageLabel(tester), '2 / 5');

      // bookmark this page
      await tap(tester, find.byKey(const ValueKey('reader-bookmark')));
      expect(app.stories.bookmarkCalls, ['add:sl2']);
      expect(find.byTooltip('Remove bookmark'), findsOneWidget);

      // to the end
      for (var i = 0; i < 4; i++) {
        await tap(tester, find.byKey(const ValueKey('reader-next')));
      }
      expect(find.text('The End'), findsWidgets);
      expect(app.stories.saved.last, 'sl5:done');
      await tap(tester, find.byKey(const ValueKey('read-again')));
      expect(pageLabel(tester), '1 / 5');
    },
  );

  testWidgets('pause blocks page turns until resumed, and leaving asks first', (
    tester,
  ) async {
    await openStories(tester);
    await tap(
      tester,
      find.byKey(const ValueKey('featured-flowers-for-the-new-year')),
    );
    await tap(tester, find.byKey(const ValueKey('read-button')));

    await tap(tester, find.byKey(const ValueKey('reader-pause')));
    expect(find.text('Paused'), findsOneWidget);
    await tester.drag(
      find.byKey(const ValueKey('story-pages')),
      const Offset(-500, 0),
      warnIfMissed: false,
    );
    await tester.pumpAndSettle();
    expect(pageLabel(tester), '1 / 5');
    await tap(tester, find.byKey(const ValueKey('reader-resume')));
    expect(find.text('Paused'), findsNothing);

    await tap(tester, find.byKey(const ValueKey('reader-close')));
    expect(find.text('Leave the story?'), findsOneWidget);
    await tap(tester, find.text('Keep reading'));
    expect(pageLabel(tester), '1 / 5');
    await tap(tester, find.byKey(const ValueKey('reader-close')));
    await tap(tester, find.text('Leave'));
    expect(
      find.byKey(const ValueKey('read-button')),
      findsOneWidget,
    ); // back on the details page
  });

  testWidgets('resumes from the last saved page', (tester) async {
    final repo = FakeStoriesRepository()
      ..position = const ReadingPosition(slideId: 'sl4', slidePosition: 4);
    await openStories(tester, stories: repo);
    expect(find.text('Continue reading'), findsOneWidget);
    expect(find.text('Page 4'), findsOneWidget);
    await tap(
      tester,
      find.byKey(const ValueKey('featured-flowers-for-the-new-year')),
    );
    expect(find.text('Continue (page 4)'), findsOneWidget);
    await tap(tester, find.byKey(const ValueKey('read-button')));
    expect(pageLabel(tester), '4 / 5');
    expect(find.text('ገጽ 4', findRichText: true), findsOneWidget);
  });

  testWidgets('reader works in landscape too', (tester) async {
    tester.view.physicalSize = const Size(2400, 1080);
    await openStories(tester);
    await tap(
      tester,
      find.byKey(const ValueKey('featured-flowers-for-the-new-year')),
    );
    await tap(tester, find.byKey(const ValueKey('read-button')));
    expect(find.text('ገጽ 1', findRichText: true), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
