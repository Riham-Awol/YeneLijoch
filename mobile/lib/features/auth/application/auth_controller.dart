import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_client.dart';
import '../../../core/network/api_exception.dart';
import '../data/auth_repository.dart';
import '../domain/auth_state.dart';
import '../domain/parent.dart';

final authRepositoryProvider = Provider(
  (ref) => AuthRepository(ref.watch(dioProvider)),
);

/// The signed-in parent (or not). Drives navigation via the router's redirect.
class AuthController extends AsyncNotifier<AuthState> {
  @override
  Future<AuthState> build() async {
    final sub = ref.watch(sessionExpiredEventsProvider).stream.listen((_) {
      state = const AsyncData(Unauthenticated(sessionExpired: true));
    });
    ref.onDispose(sub.cancel);

    final storage = ref.read(tokenStorageProvider);
    final tokens = await storage.readTokens();
    if (tokens == null) return const Unauthenticated();
    try {
      final parent = await ref.read(authRepositoryProvider).me();
      await storage.saveParent(parent);
      return Authenticated(parent);
    } on ApiException catch (e) {
      // Offline: keep the parent signed in with the cached profile.
      if (e.isNetwork) {
        final cached = await storage.readParent();
        if (cached != null) return Authenticated(cached);
      }
      await storage.clear();
      return const Unauthenticated();
    }
  }

  Future<void> _signedIn(AuthSession session) async {
    final storage = ref.read(tokenStorageProvider);
    await storage.saveTokens(session.tokens);
    await storage.saveParent(session.parent);
    state = AsyncData(Authenticated(session.parent));
  }

  /// Throws [ApiException] (e.g. EMAIL_TAKEN) so the form can show it.
  Future<void> register({
    required String fullName,
    required String email,
    required String password,
    required String passwordConfirmation,
    required String consentVersion,
    required String preferredLanguage,
  }) async {
    final session = await ref
        .read(authRepositoryProvider)
        .register(
          fullName: fullName,
          email: email,
          password: password,
          passwordConfirmation: passwordConfirmation,
          consentVersion: consentVersion,
          preferredLanguage: preferredLanguage,
        );
    await _signedIn(session);
  }

  Future<void> login({required String email, required String password}) async {
    await _signedIn(
      await ref
          .read(authRepositoryProvider)
          .login(email: email, password: password),
    );
  }

  /// Signs out on the server (best effort) and always clears local tokens.
  Future<void> logout() async {
    final storage = ref.read(tokenStorageProvider);
    final tokens = await storage.readTokens();
    if (tokens != null) {
      try {
        await ref.read(authRepositoryProvider).logout(tokens.refreshToken);
      } on ApiException {
        // Offline or already revoked: local sign-out still happens.
      }
    }
    await storage.clear();
    state = const AsyncData(Unauthenticated());
  }
}

final authControllerProvider = AsyncNotifierProvider<AuthController, AuthState>(
  AuthController.new,
);

/// Privacy notice version the parent accepted on the consent screen (kept in memory until registration).
class ConsentController extends Notifier<String?> {
  @override
  String? build() => null;
  void accept(String version) => state = version;
  void reset() => state = null;
}

final consentProvider = NotifierProvider<ConsentController, String?>(
  ConsentController.new,
);

/// Current privacy notice version from the API.
final consentVersionProvider = FutureProvider.autoDispose<String>(
  (ref) => ref.watch(authRepositoryProvider).consentVersion(),
  retry: (_, _) => null,
);
