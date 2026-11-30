// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Amharic (`am`).
class AppLocalizationsAm extends AppLocalizations {
  AppLocalizationsAm([String locale = 'am']) : super(locale);

  @override
  String get appTitle => 'Little Ethiopia';

  @override
  String get tagline => 'ኢትዮጵያን ያግኙ። ባህሎቻችንን ይለማመዱ። በታሪኮች ይማሩ።';

  @override
  String get chooseLanguage => 'ቋንቋ ይምረጡ';

  @override
  String get languageEnglish => 'እንግሊዝኛ';

  @override
  String get languageAmharic => 'አማርኛ';

  @override
  String get languageOromo => 'ኦሮምኛ';

  @override
  String get serverConnected => 'ተገናኝቷል';

  @override
  String get serverChecking => 'በማገናኘት ላይ…';

  @override
  String get serverOffline => 'አሁን ከLittle Ethiopia ጋር መገናኘት አልተቻለም።';

  @override
  String get tryAgain => 'እንደገና ይሞክሩ';
}
