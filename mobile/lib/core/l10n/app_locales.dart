import 'package:material_ui/material_ui.dart';

/// The three languages Little Ethiopia supports.
enum AppLanguage {
  en('en', 'English'),
  am('am', 'አማርኛ'),
  om('om', 'Afaan Oromoo');

  const AppLanguage(this.code, this.nativeName);

  final String code;

  /// The language's name written in that language (shown in pickers).
  final String nativeName;

  Locale get locale => Locale(code);

  static AppLanguage fromCode(String? code) => AppLanguage.values.firstWhere(
    (l) => l.code == code,
    orElse: () => AppLanguage.en,
  );
}
