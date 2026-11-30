// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get appTitle => 'Little Ethiopia';

  @override
  String get tagline =>
      'Discover Ethiopia. Experience Our Cultures. Learn Through Stories.';

  @override
  String get chooseLanguage => 'Choose your language';

  @override
  String get languageEnglish => 'English';

  @override
  String get languageAmharic => 'Amharic';

  @override
  String get languageOromo => 'Afaan Oromoo';

  @override
  String get serverConnected => 'Connected';

  @override
  String get serverChecking => 'Connecting…';

  @override
  String get serverOffline => 'We can\'t reach Little Ethiopia right now.';

  @override
  String get tryAgain => 'Try again';
}
