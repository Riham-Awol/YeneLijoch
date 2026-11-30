class Parent {
  const Parent({
    required this.id,
    required this.fullName,
    required this.email,
    required this.preferredLanguage,
  });

  factory Parent.fromJson(Map<String, dynamic> j) => Parent(
    id: j['id'] as String,
    fullName: j['fullName'] as String,
    email: j['email'] as String,
    preferredLanguage: (j['preferredLanguage'] ?? 'en') as String,
  );

  final String id;
  final String fullName;
  final String email;
  final String preferredLanguage;

  Map<String, dynamic> toJson() => {
    'id': id,
    'fullName': fullName,
    'email': email,
    'preferredLanguage': preferredLanguage,
  };
}

class AuthTokens {
  const AuthTokens({required this.accessToken, required this.refreshToken});

  factory AuthTokens.fromJson(Map<String, dynamic> j) => AuthTokens(
    accessToken: j['accessToken'] as String,
    refreshToken: j['refreshToken'] as String,
  );

  final String accessToken;
  final String refreshToken;
}

/// Result of register/login.
class AuthSession {
  const AuthSession(this.parent, this.tokens);
  final Parent parent;
  final AuthTokens tokens;
}
