import 'dart:convert';

import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import '../domain/parent.dart';

/// Where tokens live. Production uses the platform keystore (Android Keystore / iOS Keychain).
abstract class TokenStorage {
  Future<AuthTokens?> readTokens();
  Future<void> saveTokens(AuthTokens tokens);
  Future<Parent?> readParent();
  Future<void> saveParent(Parent parent);
  Future<void> clear();
}

class SecureTokenStorage implements TokenStorage {
  SecureTokenStorage([FlutterSecureStorage? storage])
    : _s = storage ?? const FlutterSecureStorage();
  final FlutterSecureStorage _s;

  static const _access = 'auth.accessToken';
  static const _refresh = 'auth.refreshToken';
  static const _parent = 'auth.parent';

  @override
  Future<AuthTokens?> readTokens() async {
    final access = await _s.read(key: _access);
    final refresh = await _s.read(key: _refresh);
    if (access == null || refresh == null) return null;
    return AuthTokens(accessToken: access, refreshToken: refresh);
  }

  @override
  Future<void> saveTokens(AuthTokens t) async {
    await _s.write(key: _access, value: t.accessToken);
    await _s.write(key: _refresh, value: t.refreshToken);
  }

  @override
  Future<Parent?> readParent() async {
    final raw = await _s.read(key: _parent);
    if (raw == null) return null;
    try {
      return Parent.fromJson(jsonDecode(raw) as Map<String, dynamic>);
    } catch (_) {
      return null;
    }
  }

  @override
  Future<void> saveParent(Parent p) =>
      _s.write(key: _parent, value: jsonEncode(p.toJson()));

  @override
  Future<void> clear() async {
    await _s.delete(key: _access);
    await _s.delete(key: _refresh);
    await _s.delete(key: _parent);
  }
}

/// For tests.
class InMemoryTokenStorage implements TokenStorage {
  AuthTokens? tokens;
  Parent? parent;
  @override
  Future<AuthTokens?> readTokens() async => tokens;
  @override
  Future<void> saveTokens(AuthTokens t) async => tokens = t;
  @override
  Future<Parent?> readParent() async => parent;
  @override
  Future<void> saveParent(Parent p) async => parent = p;
  @override
  Future<void> clear() async {
    tokens = null;
    parent = null;
  }
}
