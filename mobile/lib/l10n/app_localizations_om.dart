// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Oromo (`om`).
class AppLocalizationsOm extends AppLocalizations {
  AppLocalizationsOm([String locale = 'om']) : super(locale);

  @override
  String get appTitle => 'Little Ethiopia';

  @override
  String get tagline =>
      'Itoophiyaa Baradhu. Aadaa Keenya Muuxadhu. Seenaawwaniin Baradhu.';

  @override
  String get chooseLanguage => 'Afaan kee filadhu';

  @override
  String get languageEnglish => 'Afaan Ingiliffaa';

  @override
  String get languageAmharic => 'Afaan Amaaraa';

  @override
  String get languageOromo => 'Afaan Oromoo';

  @override
  String get serverConnected => 'Walqunnameera';

  @override
  String get serverChecking => 'Walqunnamaa jira…';

  @override
  String get serverOffline =>
      'Amma Little Ethiopia waliin walqunnamuu hin dandeenye.';

  @override
  String get tryAgain => 'Irra deebi\'ii yaali';
}
