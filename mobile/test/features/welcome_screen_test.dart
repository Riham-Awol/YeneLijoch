import 'package:flutter_test/flutter_test.dart';

import '../helpers/pump_app.dart';

void main() {
  testWidgets('shows the brand, tagline and language choices', (tester) async {
    await pumpApp(tester);
    expect(find.text('Little Ethiopia'), findsWidgets);
    expect(
      find.text(
        'Discover Ethiopia. Experience Our Cultures. Learn Through Stories.',
      ),
      findsOneWidget,
    );
    expect(find.text('English'), findsOneWidget);
    expect(find.text('አማርኛ'), findsOneWidget);
    expect(find.text('Afaan Oromoo'), findsOneWidget);
  });

  testWidgets('switching to Amharic translates the UI and is remembered', (
    tester,
  ) async {
    final app = await pumpApp(tester);
    await tester.tap(find.text('አማርኛ'));
    await tester.pumpAndSettle();
    expect(find.text('እንጀምር'), findsOneWidget);
    expect(app.prefs.getString('app.language'), 'am');
  });

  testWidgets(
    'Afaan Oromoo works even though Flutter has no built-in Oromo strings',
    (tester) async {
      await pumpApp(tester, prefs: {'app.language': 'om'});
      expect(tester.takeException(), isNull);
      expect(find.text('Haa jalqabnu'), findsOneWidget);
    },
  );

  testWidgets('shows connected status when the API is healthy', (tester) async {
    await pumpApp(tester);
    expect(find.text('Connected'), findsOneWidget);
  });

  testWidgets(
    'shows an offline message with retry when the API is unreachable',
    (tester) async {
      await pumpApp(tester, health: FakeHealthRepository(fail: true));
      expect(
        find.text("We can't reach Little Ethiopia right now."),
        findsOneWidget,
      );
      expect(find.text('Try again'), findsOneWidget);
    },
  );
}
