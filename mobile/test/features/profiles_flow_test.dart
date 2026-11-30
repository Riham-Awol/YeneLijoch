import 'package:flutter_test/flutter_test.dart';
import 'package:little_ethiopia/features/profiles/domain/child_profile.dart';
import 'package:material_ui/material_ui.dart';

import '../helpers/fakes.dart';
import '../helpers/pump_app.dart';

Future<void> tapText(WidgetTester tester, String text) async {
  final f = find.text(text);
  await tester.ensureVisible(f.last);
  await tester.tap(f.last);
  await tester.pumpAndSettle();
}

Future<void> tapKey(WidgetTester tester, String key) async {
  final f = find.byKey(ValueKey(key));
  await tester.ensureVisible(f);
  await tester.tap(f);
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('creates a profile with avatar, age, language and narration', (
    tester,
  ) async {
    final app = await pumpApp(tester, signedIn: true);
    await tapKey(tester, 'add-profile');
    expect(find.text('New child profile'), findsOneWidget);

    await tapText(tester, 'Save');
    expect(find.text('This field is required'), findsOneWidget);

    await tester.enterText(
      find.widgetWithText(TextFormField, 'Nickname'),
      'ሀና',
    );
    await tapKey(tester, 'choose-avatar');
    expect(find.text('Pick an avatar'), findsOneWidget);
    await tapKey(tester, 'avatar-gelada');

    expect(find.text('5 years'), findsOneWidget);
    await tester.tap(find.byTooltip('+'));
    await tester.tap(find.byTooltip('+'));
    await tester.pumpAndSettle();
    expect(find.text('7 years'), findsOneWidget);

    await tapText(tester, 'Afaan Oromoo');
    await tapText(tester, 'Read aloud when my child taps');
    await tapText(tester, 'Save');

    final input = app.profiles.lastInput!;
    expect(input.toJson(), {
      'nickname': 'ሀና',
      'avatarKey': 'gelada',
      'preferredLanguage': 'om',
      'narrationMode': 'ON_TAP',
      'age': 7,
    });
    expect(find.text("Who's reading today?"), findsOneWidget);
    expect(find.text('ሀና'), findsOneWidget);
  });

  testWidgets(
    'selects a profile, opens the child dashboard, and switches back',
    (tester) async {
      final app = await pumpApp(
        tester,
        signedIn: true,
        profiles: FakeProfilesRepository([hana, dawit]),
      );
      await tapKey(tester, 'profile-c2');
      expect(find.text('Selam, Dawit!'), findsOneWidget);
      expect(app.profiles.activeChild?.id, 'c2');

      await tapText(tester, 'Switch profile');
      expect(app.profiles.activeChild, isNull);
      expect(find.text("Who's reading today?"), findsOneWidget);
    },
  );

  testWidgets('edits and deletes a profile in edit mode', (tester) async {
    final app = await pumpApp(
      tester,
      signedIn: true,
      profiles: FakeProfilesRepository([hana, dawit]),
    );
    await tapText(tester, 'Edit profiles');
    await tapKey(tester, 'profile-c1');
    expect(find.text('Edit profile'), findsOneWidget);
    expect(find.text('6 years'), findsOneWidget);

    await tester.enterText(
      find.widgetWithText(TextFormField, 'Nickname'),
      'Hanni',
    );
    await tapText(tester, 'Save');
    expect(app.profiles.children.first.nickname, 'Hanni');
    expect(find.text('Hanni'), findsOneWidget);

    await tapKey(tester, 'profile-c2');
    await tapText(tester, 'Delete profile');
    expect(find.text("Delete Dawit's profile?"), findsOneWidget);
    await tapText(tester, 'Delete');
    expect(app.profiles.children.map((c) => c.id), ['c1']);
    expect(find.text('Dawit'), findsNothing);
  });

  test('profile input sends either an age or a date of birth', () {
    const byAge = ChildProfileInput(
      nickname: ' Hana ',
      avatarKey: 'lion',
      preferredLanguage: 'en',
      narrationMode: NarrationMode.off,
      age: 4,
    );
    expect(byAge.toJson(), {
      'nickname': 'Hana',
      'avatarKey': 'lion',
      'preferredLanguage': 'en',
      'narrationMode': 'OFF',
      'age': 4,
    });
    final byDob = ChildProfileInput(
      nickname: 'Hana',
      avatarKey: 'lion',
      preferredLanguage: 'en',
      narrationMode: NarrationMode.auto,
      dateOfBirth: DateTime(2019, 3, 7),
    );
    expect(byDob.toJson()['dateOfBirth'], '2019-03-07');
    expect(byDob.toJson().containsKey('age'), isFalse);
  });
}
