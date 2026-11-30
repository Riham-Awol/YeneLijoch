enum NarrationMode {
  auto('AUTO'),
  onTap('ON_TAP'),
  off('OFF');

  const NarrationMode(this.api);
  final String api;
  static NarrationMode fromApi(String? v) => NarrationMode.values.firstWhere((m) => m.api == v, orElse: () => NarrationMode.auto);
}

class ChildProfile {
  const ChildProfile({
    required this.id,
    required this.nickname,
    required this.age,
    required this.avatarKey,
    required this.preferredLanguage,
    required this.narrationMode,
    this.birthYear,
    this.birthMonth,
  });

  factory ChildProfile.fromJson(Map<String, dynamic> j) => ChildProfile(
        id: j['id'] as String,
        nickname: j['nickname'] as String,
        age: (j['age'] as num).toInt(),
        avatarKey: j['avatarKey'] as String,
        preferredLanguage: j['preferredLanguage'] as String,
        narrationMode: NarrationMode.fromApi(j['narrationMode'] as String?),
        birthYear: (j['birthYear'] as num?)?.toInt(),
        birthMonth: (j['birthMonth'] as num?)?.toInt(),
      );

  final String id;
  final String nickname;
  final int age;
  final String avatarKey;
  final String preferredLanguage;
  final NarrationMode narrationMode;
  final int? birthYear;
  final int? birthMonth;
}

/// Form input. Exactly one of [age] or [dateOfBirth] is sent.
class ChildProfileInput {
  const ChildProfileInput({
    required this.nickname,
    required this.avatarKey,
    required this.preferredLanguage,
    required this.narrationMode,
    this.age,
    this.dateOfBirth,
  });

  final String nickname;
  final String avatarKey;
  final String preferredLanguage;
  final NarrationMode narrationMode;
  final int? age;
  final DateTime? dateOfBirth;

  Map<String, dynamic> toJson() => {
        'nickname': nickname.trim(),
        'avatarKey': avatarKey,
        'preferredLanguage': preferredLanguage,
        'narrationMode': narrationMode.api,
        if (dateOfBirth != null)
          'dateOfBirth': '${dateOfBirth!.year.toString().padLeft(4, '0')}-${dateOfBirth!.month.toString().padLeft(2, '0')}-${dateOfBirth!.day.toString().padLeft(2, '0')}'
        else
          'age': age,
      };
}
