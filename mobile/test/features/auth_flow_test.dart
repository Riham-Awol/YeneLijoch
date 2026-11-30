import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:little_ethiopia/app/router.dart';
import 'package:little_ethiopia/core/network/api_client.dart';
import 'package:little_ethiopia/features/auth/domain/auth_state.dart';
import 'package:material_ui/material_ui.dart';

import '../helpers/fakes.dart';
import '../helpers/pump_app.dart';

Future<void> tapText(WidgetTester tester, String text) async {
  final f = find.text(text);
  await tester.ensureVisible(f.last);
  await tester.tap(f.last);
  await tester.pumpAndSettle();
}

Future<void> enter(WidgetTester tester, String label, String value) async {
  final f = find.widgetWithText(TextFormField, label);
  await tester.ensureVisible(f);
  await tester.enterText(f, value);
  await tester.pump();
}

void main() {
  group('registration', () {
    testWidgets('welcome → language → consent → register → profiles', (
      tester,
    ) async {
      final app = await pumpApp(tester);
      await tapText(tester, 'Get started');

      // Language selection switches the UI immediately.
      expect(
        find.text('Which language should Little Ethiopia speak?'),
        findsOneWidget,
      );
      await tester.tap(find.byKey(const ValueKey('language-card-om')));
      await tester.pumpAndSettle();
      expect(
        find.text('Little Ethiopia afaan kamiin haa dubbatu?'),
        findsOneWidget,
      );
      await tester.tap(find.byKey(const ValueKey('language-card-en')));
      await tester.pumpAndSettle();
      await tapText(tester, 'Continue');

      // Consent: the button stays disabled until the box is ticked.
      expect(find.text('For parents and guardians'), findsOneWidget);
      expect(
        find.textContaining('Privacy Notice (version 1.0)'),
        findsOneWidget,
      );
      await tapText(tester, 'I agree, continue');
      expect(find.text('Create a parent account'), findsNothing);
      await tester.tap(find.byKey(const ValueKey('consent-checkbox')));
      await tester.pumpAndSettle();
      await tapText(tester, 'I agree, continue');

      // Client-side validation
      expect(find.text('Create a parent account'), findsOneWidget);
      await tapText(tester, 'Create account');
      expect(find.text('This field is required'), findsWidgets);
      await enter(tester, 'Full name', 'Almaz Bekele');
      await enter(tester, 'Email', 'not-an-email');
      await enter(tester, 'Password', 'short');
      await enter(tester, 'Confirm password', 'different');
      await tapText(tester, 'Create account');
      expect(find.text('Enter a valid email address'), findsOneWidget);
      expect(
        find.text('Password must be at least 10 characters'),
        findsOneWidget,
      );
      expect(find.text('Passwords do not match'), findsOneWidget);
      expect(app.auth.calls['register'], isNull);

      await enter(tester, 'Email', 'almaz@example.test');
      await enter(tester, 'Password', 'Selam2026safe');
      await enter(tester, 'Confirm password', 'Selam2026safe');
      await tapText(tester, 'Create account');

      expect(app.auth.calls['register'], {
        'fullName': 'Almaz Bekele',
        'email': 'almaz@example.test',
        'consentVersion': '1.0',
        'preferredLanguage': 'en',
      });
      expect(app.storage.tokens?.refreshToken, 'refresh-1');
      expect(find.text("Who's reading today?"), findsOneWidget);
      expect(
        find.text("Let's create a profile for your child."),
        findsOneWidget,
      );
    });

    testWidgets('shows a server error when the email is taken', (tester) async {
      final app = await pumpApp(
        tester,
        auth: FakeAuthRepository()..emailTaken = true,
      );
      await tapText(tester, 'Get started');
      await tapText(tester, 'Continue');
      await tester.tap(find.byKey(const ValueKey('consent-checkbox')));
      await tester.pumpAndSettle();
      await tapText(tester, 'I agree, continue');
      await enter(tester, 'Full name', 'Almaz');
      await enter(tester, 'Email', 'taken@example.test');
      await enter(tester, 'Password', 'Selam2026safe');
      await enter(tester, 'Confirm password', 'Selam2026safe');
      await tapText(tester, 'Create account');
      expect(
        find.text('An account with this email already exists.'),
        findsWidgets,
      );
      expect(app.storage.tokens, isNull);
    });

    testWidgets('consent screen offers retry when offline', (tester) async {
      await pumpApp(tester, auth: FakeAuthRepository()..offline = true);
      await tapText(tester, 'Get started');
      await tapText(tester, 'Continue');
      expect(
        find.textContaining("We can't reach Little Ethiopia"),
        findsOneWidget,
      );
      expect(find.text('Try again'), findsOneWidget);
    });
  });

  group('login and logout', () {
    testWidgets('signs in, lists profiles, and signs out', (tester) async {
      final app = await pumpApp(
        tester,
        profiles: FakeProfilesRepository([hana, dawit]),
      );
      await tapText(tester, 'I already have an account');
      await enter(tester, 'Email', 'almaz@example.test');
      await enter(tester, 'Password', 'wrong-password1');
      await tapText(tester, 'Sign in');
      expect(find.text('Email or password is incorrect.'), findsOneWidget);

      await enter(tester, 'Password', 'Selam2026safe');
      await tapText(tester, 'Sign in');
      expect(find.text('Hana'), findsOneWidget);
      expect(find.text('Dawit'), findsOneWidget);

      await tapText(tester, 'Sign out');
      expect(app.auth.calls['logout'], {'refreshToken': 'refresh-1'});
      expect(app.storage.tokens, isNull);
      expect(find.text('Get started'), findsOneWidget);
    });

    testWidgets('restores a saved session on launch', (tester) async {
      await pumpApp(
        tester,
        signedIn: true,
        profiles: FakeProfilesRepository([hana]),
      );
      expect(find.text("Who's reading today?"), findsOneWidget);
      expect(find.text('Hana'), findsOneWidget);
    });

    testWidgets('offline at launch without a cached profile signs out safely', (
      tester,
    ) async {
      final app = await pumpApp(
        tester,
        auth: FakeAuthRepository()..offline = true,
        signedIn: true,
      );
      expect(find.text('Get started'), findsOneWidget);
      expect(app.storage.tokens, isNull);
    });

    testWidgets('returns to sign-in with a message when the session expires', (
      tester,
    ) async {
      final app = await pumpApp(
        tester,
        signedIn: true,
        profiles: FakeProfilesRepository([hana]),
      );
      app.container.read(sessionExpiredEventsProvider).add(null);
      await tester.pumpAndSettle();
      expect(find.text('Welcome back'), findsOneWidget);
      expect(
        find.text('Your session has ended. Please sign in again.'),
        findsOneWidget,
      );
    });
  });

  group('forgot password', () {
    testWidgets('requests a code and resets the password', (tester) async {
      final app = await pumpApp(tester);
      await tapText(tester, 'I already have an account');
      await tapText(tester, 'Forgot password?');
      await enter(tester, 'Email', 'almaz@example.test');
      await tapText(tester, 'Send code');
      expect(app.auth.calls['forgot'], {'email': 'almaz@example.test'});
      expect(
        find.textContaining('If an account exists for almaz@example.test'),
        findsOneWidget,
      );

      await tester.enterText(
        find.byKey(const ValueKey('reset-code')),
        'WRONG123',
      );
      await enter(tester, 'New password', 'NewPassword2026');
      await enter(tester, 'Confirm password', 'NewPassword2026');
      await tapText(tester, 'Change password');
      expect(find.text('This code is wrong or has expired.'), findsOneWidget);

      await tester.enterText(
        find.byKey(const ValueKey('reset-code')),
        'abcd2345',
      );
      await tapText(tester, 'Change password');
      expect(app.auth.calls['reset'], {
        'email': 'almaz@example.test',
        'code': 'abcd2345',
      });
      expect(
        find.text('Your password has been changed. Please sign in.'),
        findsOneWidget,
      );
      expect(find.text('Welcome back'), findsOneWidget);
    });
  });

  group('router guard', () {
    const none = AsyncData<Never?>(null);
    String? go(
      AsyncValue<AuthState> auth,
      String loc, {
      bool hasChild = false,
    }) => authRedirect(
      auth: auth,
      activeChild: hasChild ? const AsyncData(hana) : none,
      location: loc,
    );

    test('waits on the splash screen while the session is checked', () {
      expect(go(const AsyncLoading(), '/profiles'), '/splash');
      expect(go(const AsyncLoading(), '/splash'), isNull);
    });
    test('signed-out parents can only reach public screens', () {
      const out = AsyncData<AuthState>(Unauthenticated());
      expect(go(out, '/'), isNull);
      expect(go(out, '/register'), isNull);
      expect(go(out, '/profiles'), '/');
      expect(go(out, '/child'), '/');
      expect(
        go(const AsyncData(Unauthenticated(sessionExpired: true)), '/profiles'),
        '/login',
      );
    });
    test('signed-in parents skip auth screens and need an active child for the child area', () {
      const signedIn = AsyncData<AuthState>(Authenticated(testParent));
      expect(go(signedIn, '/login'), '/profiles');
      expect(go(signedIn, '/splash'), '/profiles');
      expect(go(signedIn, '/profiles/new'), isNull);
      expect(go(signedIn, '/child'), '/profiles');
      expect(go(signedIn, '/child', hasChild: true), isNull);
    });
  });
}
