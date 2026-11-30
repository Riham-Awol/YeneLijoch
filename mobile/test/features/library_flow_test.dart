import 'package:flutter_test/flutter_test.dart';
import 'package:little_ethiopia/features/library/domain/library_models.dart';
import 'package:material_ui/material_ui.dart';

import '../helpers/fake_library.dart';
import '../helpers/fakes.dart';
import '../helpers/pump_app.dart';

Future<void> tap(WidgetTester tester, Finder f) async {
  await tester.ensureVisible(f.first);
  await tester.tap(f.first);
  await tester.pumpAndSettle();
}

/// Signs in, picks Hana (Amharic story language, age 6) and opens Explore.
Future<TestApp> openExplore(
  WidgetTester tester, {
  FakeLibraryRepository? library,
}) async {
  final app = await pumpApp(
    tester,
    signedIn: true,
    profiles: FakeProfilesRepository([hana]),
    library: library,
  );
  await tap(tester, find.byKey(const ValueKey('profile-c1')));
  await tap(tester, find.byKey(const ValueKey('open-explore')));
  return app;
}

void main() {
  testWidgets(
    'Explore shows communities, topics and regions using the child\'s language and age',
    (tester) async {
      final app = await openExplore(tester);
      expect(find.text('Explore Ethiopia'), findsWidgets);
      expect(find.text('Oromo'), findsOneWidget);
      expect(find.text('Sidama'), findsWidgets);
      expect(find.text('Language and greetings'), findsOneWidget);
      expect(find.text('2 facts'), findsOneWidget);
      expect(
        find.text('Sample'),
        findsWidgets,
      ); // sample content is always labelled
      expect(
        find.text('Coming soon'),
        findsWidgets,
      ); // placeholder profiles too
      expect(
        app.library.calls.first,
        'explore:am:6',
      ); // Hana reads in Amharic and is 6
    },
  );

  testWidgets(
    'community detail shows where they live, topics, fact cards with sources and related communities',
    (tester) async {
      await openExplore(tester);
      await tap(tester, find.byKey(const ValueKey('community-oromo')));
      expect(
        find.textContaining('being prepared with community members'),
        findsOneWidget,
      );
      expect(find.text('Where they live'), findsOneWidget);
      expect(find.text('Oromia'), findsWidgets);
      expect(find.text('Adama'), findsOneWidget);
      expect(find.text('Did you know?'), findsOneWidget);
      expect(find.text('Writing Afaan Oromoo'), findsOneWidget);
      expect(find.text('You might also like'), findsOneWidget);

      await tap(tester, find.byTooltip('Where this comes from'));
      expect(find.textContaining('britannica.com'), findsOneWidget);
      expect(
        find.textContaining('still being reviewed by cultural experts'),
        findsOneWidget,
      );
    },
  );

  testWidgets('community list filters by region and searches', (tester) async {
    final app = await openExplore(tester);
    await tap(tester, find.text('See all'));
    expect(find.byKey(const ValueKey('community-oromo')), findsOneWidget);
    await tap(tester, find.byKey(const ValueKey('region-sidama')));
    expect(app.library.calls.last, 'communities:am::r2:');
    expect(find.byKey(const ValueKey('community-oromo')), findsNothing);
    expect(find.byKey(const ValueKey('community-sidama')), findsOneWidget);

    await tester.enterText(
      find.byKey(const ValueKey('community-search')),
      'zzz',
    );
    await tester.testTextInput.receiveAction(TextInputAction.search);
    await tester.pumpAndSettle();
    expect(find.text('Nothing found. Try another word!'), findsOneWidget);
  });

  testWidgets('topic page lists facts and communities', (tester) async {
    final app = await openExplore(tester);
    await tap(
      tester,
      find.byKey(const ValueKey('category-language-and-greetings')),
    );
    expect(app.library.calls.last, 'category:language-and-greetings:');
    expect(find.text('Writing Afaan Oromoo'), findsOneWidget);
    expect(find.byKey(const ValueKey('community-oromo')), findsOneWidget);
  });

  testWidgets('search shows results and a friendly empty state', (
    tester,
  ) async {
    final app = await openExplore(tester);
    await tester.enterText(
      find.byKey(const ValueKey('library-search')),
      'Qubee',
    );
    await tester.testTextInput.receiveAction(TextInputAction.search);
    await tester.pumpAndSettle();
    expect(app.library.calls.last, 'search:Qubee:am');
    expect(find.text('Writing Afaan Oromoo'), findsOneWidget);
    expect(find.byKey(const ValueKey('community-oromo')), findsOneWidget);
  });

  testWidgets('shows an error with retry when offline', (tester) async {
    final lib = FakeLibraryRepository()..fail = true;
    await openExplore(tester, library: lib);
    expect(
      find.textContaining("We can't reach Little Ethiopia"),
      findsOneWidget,
    );
    lib.fail = false;
    await tap(tester, find.text('Try again'));
    expect(find.text('Oromo'), findsOneWidget);
  });

  testWidgets(
    'renders Ge\'ez and Afaan Oromoo text without overflow at large text scale',
    (tester) async {
      tester.platformDispatcher.textScaleFactorTestValue = 1.6;
      addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
      final lib = _GeezLibrary();
      await openExplore(tester, library: lib);
      expect(find.text('ኦሮሞ'), findsOneWidget);
      expect(find.text('Afaan fi Nagaa Gaafachuu'), findsOneWidget);
      expect(tester.takeException(), isNull);
    },
  );
}

class _GeezLibrary extends FakeLibraryRepository {
  @override
  Future<ExploreData> explore({required String lang, int? age}) async =>
      const ExploreData(
        communities: [
          CommunityCard(
            id: 'm1',
            slug: 'oromo',
            name: 'ኦሮሞ',
            regions: [RegionRef(id: 'r1', slug: 'oromia', name: 'ኦሮሚያ')],
          ),
        ],
        categories: [
          CategoryCard(
            id: 'c1',
            slug: 'lang',
            name: 'Afaan fi Nagaa Gaafachuu',
            iconKey: 'language',
            colorHex: '#3A86FF',
            factCount: 4,
          ),
        ],
        regions: [RegionRef(id: 'r1', slug: 'oromia', name: 'ኦሮሚያ')],
      );
}
