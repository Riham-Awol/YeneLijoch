import 'package:little_ethiopia/core/network/api_exception.dart';
import 'package:little_ethiopia/features/auth/data/auth_repository.dart';
import 'package:little_ethiopia/features/auth/domain/parent.dart';
import 'package:little_ethiopia/features/profiles/data/profiles_repository.dart';
import 'package:little_ethiopia/features/profiles/domain/child_profile.dart';

const testParent = Parent(
  id: 'p1',
  fullName: 'Almaz Bekele',
  email: 'almaz@example.test',
  preferredLanguage: 'en',
);
const testTokens = AuthTokens(
  accessToken: 'access-1',
  refreshToken: 'refresh-1',
);

class FakeAuthRepository implements AuthRepository {
  final calls = <String, Map<String, Object?>>{};
  String password = 'Selam2026safe';
  bool emailTaken = false;
  bool offline = false;
  String consent = '1.0';
  String resetCode = 'ABCD2345';

  ApiException? _offline() => offline
      ? const ApiException(code: 'NETWORK_ERROR', message: 'offline')
      : null;

  @override
  Future<AuthSession> register({
    required String fullName,
    required String email,
    required String password,
    required String passwordConfirmation,
    required String consentVersion,
    required String preferredLanguage,
  }) async {
    calls['register'] = {
      'fullName': fullName,
      'email': email,
      'consentVersion': consentVersion,
      'preferredLanguage': preferredLanguage,
    };
    if (_offline() case final e?) throw e;
    if (emailTaken) {
      throw const ApiException(
        code: 'EMAIL_TAKEN',
        message: 'taken',
        statusCode: 409,
      );
    }
    return AuthSession(
      Parent(
        id: 'p1',
        fullName: fullName,
        email: email,
        preferredLanguage: preferredLanguage,
      ),
      testTokens,
    );
  }

  @override
  Future<AuthSession> login({
    required String email,
    required String password,
  }) async {
    calls['login'] = {'email': email};
    if (_offline() case final e?) throw e;
    if (password != this.password) {
      throw const ApiException(
        code: 'INVALID_CREDENTIALS',
        message: 'bad',
        statusCode: 401,
      );
    }
    return const AuthSession(testParent, testTokens);
  }

  @override
  Future<Parent> me() async {
    if (_offline() case final e?) throw e;
    return testParent;
  }

  @override
  Future<void> logout(String refreshToken) async =>
      calls['logout'] = {'refreshToken': refreshToken};

  @override
  Future<String> consentVersion() async {
    if (_offline() case final e?) throw e;
    return consent;
  }

  @override
  Future<void> forgotPassword(String email) async =>
      calls['forgot'] = {'email': email};

  @override
  Future<void> resetPassword({
    required String email,
    required String code,
    required String password,
    required String passwordConfirmation,
  }) async {
    calls['reset'] = {'email': email, 'code': code};
    if (code.toUpperCase() != resetCode) {
      throw const ApiException(
        code: 'INVALID_RESET_CODE',
        message: 'bad code',
        statusCode: 400,
      );
    }
  }
}

class FakeProfilesRepository implements ProfilesRepository {
  FakeProfilesRepository([List<ChildProfile>? initial])
    : children = [...?initial];
  final List<ChildProfile> children;
  ChildProfile? activeChild;
  ChildProfileInput? lastInput;
  int _id = 100;

  ChildProfile _from(String id, ChildProfileInput i) => ChildProfile(
    id: id,
    nickname: i.nickname.trim(),
    age: i.age ?? (DateTime.now().year - i.dateOfBirth!.year),
    avatarKey: i.avatarKey,
    preferredLanguage: i.preferredLanguage,
    narrationMode: i.narrationMode,
  );

  @override
  Future<List<ChildProfile>> list() async => [...children];

  @override
  Future<ChildProfile> create(ChildProfileInput input) async {
    lastInput = input;
    final c = _from('c${_id++}', input);
    children.add(c);
    return c;
  }

  @override
  Future<ChildProfile> update(String id, ChildProfileInput input) async {
    lastInput = input;
    final c = _from(id, input);
    children[children.indexWhere((x) => x.id == id)] = c;
    return c;
  }

  @override
  Future<void> delete(String id) async =>
      children.removeWhere((c) => c.id == id);

  @override
  Future<ChildProfile> activate(String id) async =>
      activeChild = children.firstWhere((c) => c.id == id);

  @override
  Future<ChildProfile?> active() async => activeChild;

  @override
  Future<void> clearActive() async => activeChild = null;
}

const hana = ChildProfile(
  id: 'c1',
  nickname: 'Hana',
  age: 6,
  avatarKey: 'lion',
  preferredLanguage: 'am',
  narrationMode: NarrationMode.auto,
);
const dawit = ChildProfile(
  id: 'c2',
  nickname: 'Dawit',
  age: 8,
  avatarKey: 'walia',
  preferredLanguage: 'om',
  narrationMode: NarrationMode.onTap,
);
