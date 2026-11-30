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

  @override
  String get getStarted => 'እንጀምር';

  @override
  String get haveAccount => 'መለያ አለኝ';

  @override
  String get languageTitle => 'Little Ethiopia በየትኛው ቋንቋ ይናገር?';

  @override
  String get languageSubtitle => 'ይህንን በማንኛውም ጊዜ መቀየር ይችላሉ።';

  @override
  String get continueLabel => 'ቀጥል';

  @override
  String get consentTitle => 'ለወላጆችና ለአሳዳጊዎች';

  @override
  String get consentIntro =>
      'Little Ethiopia ከ3 እስከ 10 ዓመት ለሆኑ ልጆች የተዘጋጀ ነው። መለያውን መክፈት ያለበት ወላጅ ወይም አሳዳጊ ነው።';

  @override
  String get consentPoint1 =>
      'የሚያስፈልገንን ብቻ እንጠይቃለን፦ የእርስዎን ስምና ኢሜይል፣ ለእያንዳንዱ ልጅ ደግሞ የቅጽል ስምና ዕድሜ።';

  @override
  String get consentPoint2 => 'የልጆችን ፎቶ፣ ሙሉ ስም ወይም ትክክለኛ አድራሻ በፍጹም አንጠይቅም።';

  @override
  String get consentPoint3 => 'የልጆችዎን መገለጫዎች በማንኛውም ጊዜ ማስተካከል ወይም መሰረዝ ይችላሉ።';

  @override
  String get consentPoint4 => 'የይለፍ ቃልዎ ደህንነቱ በተጠበቀ መንገድ ይቀመጣል፤ ለማንም አይሰጥም።';

  @override
  String consentCheckbox(String version) {
    return 'እኔ ወላጅ ወይም ሕጋዊ አሳዳጊ ነኝ፤ በግላዊነት ማስታወቂያው (ስሪት $version) እስማማለሁ።';
  }

  @override
  String get consentContinue => 'እስማማለሁ፣ ቀጥል';

  @override
  String get registerTitle => 'የወላጅ መለያ ይክፈቱ';

  @override
  String get fullNameLabel => 'ሙሉ ስም';

  @override
  String get emailLabel => 'ኢሜይል';

  @override
  String get passwordLabel => 'የይለፍ ቃል';

  @override
  String get confirmPasswordLabel => 'የይለፍ ቃሉን ያረጋግጡ';

  @override
  String get passwordHint => 'ቢያንስ 10 ቁምፊዎች፣ ፊደላትና ቁጥሮችን ያካተተ።';

  @override
  String get createAccount => 'መለያ ክፈት';

  @override
  String get alreadyHaveAccount => 'መለያ አለዎት? ይግቡ';

  @override
  String get showPassword => 'የይለፍ ቃሉን አሳይ';

  @override
  String get hidePassword => 'የይለፍ ቃሉን ደብቅ';

  @override
  String get errorRequired => 'ይህ መስክ ያስፈልጋል';

  @override
  String get errorEmail => 'ትክክለኛ የኢሜይል አድራሻ ያስገቡ';

  @override
  String get errorPasswordShort => 'የይለፍ ቃል ቢያንስ 10 ቁምፊዎች መሆን አለበት';

  @override
  String get errorPasswordLetterNumber => 'ፊደላትንና ቁጥሮችን ይጠቀሙ';

  @override
  String get errorPasswordMismatch => 'የይለፍ ቃሎቹ አይመሳሰሉም';

  @override
  String get errorNetwork =>
      'አሁን ከLittle Ethiopia ጋር መገናኘት አልተቻለም። የኢንተርኔት ግንኙነትዎን ያረጋግጡ።';

  @override
  String get errorGeneric => 'የሆነ ችግር ተፈጥሯል። እባክዎ እንደገና ይሞክሩ።';

  @override
  String get errorEmailTaken => 'በዚህ ኢሜይል የተከፈተ መለያ አለ።';

  @override
  String get errorInvalidCredentials => 'ኢሜይሉ ወይም የይለፍ ቃሉ ትክክል አይደለም።';

  @override
  String get errorRateLimited =>
      'በጣም ብዙ ሙከራዎች ተደርገዋል። ጥቂት ደቂቃዎች ቆይተው እንደገና ይሞክሩ።';

  @override
  String get errorInvalidResetCode => 'ኮዱ ትክክል አይደለም ወይም ጊዜው አልፎበታል።';

  @override
  String get errorConsentOutdated => 'የግላዊነት ማስታወቂያው ተሻሽሏል። እባክዎ እንደገና ይመልከቱት።';

  @override
  String get errorProfileLimit => 'ተጨማሪ የልጅ መገለጫ መፍጠር አይቻልም።';

  @override
  String get errorSessionExpired => 'ክፍለ ጊዜዎ አብቅቷል። እባክዎ እንደገና ይግቡ።';

  @override
  String get loginTitle => 'እንኳን ደህና መጡ';

  @override
  String get signIn => 'ግባ';

  @override
  String get forgotPasswordLink => 'የይለፍ ቃል ረሱ?';

  @override
  String get noAccount => 'አዲስ ነዎት? መለያ ይክፈቱ';

  @override
  String get forgotTitle => 'የይለፍ ቃልዎን ይቀይሩ';

  @override
  String get forgotIntro => 'ኢሜይልዎን ያስገቡ። የይለፍ ቃልዎን ለመቀየር ኮድ እንልክልዎታለን።';

  @override
  String get sendCode => 'ኮድ ላክ';

  @override
  String codeSentInfo(String email) {
    return 'ለ$email መለያ ካለ ኮድ ልከናል። ኮዱ በ30 ደቂቃ ውስጥ ጊዜው ያልፋል።';
  }

  @override
  String get resetTitle => 'ኮዱን ያስገቡ';

  @override
  String get resetCodeLabel => 'የማስጀመሪያ ኮድ';

  @override
  String get newPasswordLabel => 'አዲስ የይለፍ ቃል';

  @override
  String get resetPassword => 'የይለፍ ቃል ቀይር';

  @override
  String get passwordChanged => 'የይለፍ ቃልዎ ተቀይሯል። እባክዎ ይግቡ።';

  @override
  String get haveCode => 'ኮድ አለኝ';

  @override
  String get whoIsReading => 'ዛሬ ማን ያነባል?';

  @override
  String get addProfile => 'ልጅ ጨምር';

  @override
  String get manageProfiles => 'መገለጫዎችን አስተካክል';

  @override
  String get done => 'ተጠናቋል';

  @override
  String get signOut => 'ውጣ';

  @override
  String get noProfilesYet => 'ለልጅዎ መገለጫ እንፍጠር።';

  @override
  String get newProfileTitle => 'አዲስ የልጅ መገለጫ';

  @override
  String get editProfileTitle => 'መገለጫ አስተካክል';

  @override
  String get nicknameLabel => 'የቅጽል ስም';

  @override
  String get nicknameHint => 'ሙሉ ስም አያስፈልግም — የቅጽል ስም በቂ ነው።';

  @override
  String get ageLabel => 'ዕድሜ';

  @override
  String ageYears(int age) {
    return '$age ዓመት';
  }

  @override
  String get useBirthDate => 'በምትኩ የትውልድ ቀን ያስገቡ';

  @override
  String get useAge => 'በምትኩ ዕድሜ ያስገቡ';

  @override
  String get birthDateLabel => 'የትውልድ ቀን';

  @override
  String get pickDate => 'ቀን ይምረጡ';

  @override
  String get storyLanguageLabel => 'የታሪክ ቋንቋ';

  @override
  String get narrationLabel => 'ትረካ';

  @override
  String get narrationAuto => 'ታሪኮችን በራስ-ሰር ጮክ ብሎ ያንብብ';

  @override
  String get narrationOnTap => 'ልጄ ሲነካ ጮክ ብሎ ያንብብ';

  @override
  String get narrationOff => 'ትረካ የለም';

  @override
  String get chooseAvatar => 'አምሳያ ይምረጡ';

  @override
  String get changeAvatar => 'ቀይር';

  @override
  String get saveProfile => 'አስቀምጥ';

  @override
  String get deleteProfile => 'መገለጫውን ሰርዝ';

  @override
  String deleteConfirmTitle(String name) {
    return 'የ$name መገለጫ ይሰረዝ?';
  }

  @override
  String get deleteConfirmBody => 'ይህ ሊመለስ አይችልም።';

  @override
  String get cancel => 'ይቅር';

  @override
  String get delete => 'ሰርዝ';

  @override
  String get avatarTitle => 'አምሳያ ይምረጡ';

  @override
  String childGreeting(String name) {
    return 'ሰላም፣ $name!';
  }

  @override
  String get childComingSoon =>
      'ታሪኮች በቅርቡ ይመጣሉ! በቅርቡ እዚህ የኢትዮጵያን ባህሎች አብረን እንቃኛለን።';

  @override
  String get switchProfile => 'መገለጫ ቀይር';

  @override
  String editProfileFor(String name) {
    return '$nameን አስተካክል';
  }

  @override
  String get exploreEthiopia => 'ኢትዮጵያን እንቃኝ';

  @override
  String get exploreSubtitle => 'የኢትዮጵያን ሕዝቦች፣ ቦታዎችና ባህሎች እንተዋወቅ።';

  @override
  String get communitiesTitle => 'ማኅበረሰቦች';

  @override
  String get categoriesTitle => 'ርዕሶች';

  @override
  String get searchHint => 'ሕዝቦችን፣ ቦታዎችንና እውነታዎችን ይፈልጉ';

  @override
  String get allRegions => 'ሁሉም ክልሎች';

  @override
  String get whereTheyLive => 'የሚኖሩበት';

  @override
  String get factsTitle => 'ያውቁ ኖሯል?';

  @override
  String get relatedCommunities => 'ይህም ሊወዱት ይችላሉ';

  @override
  String get noResults => 'ምንም አልተገኘም። ሌላ ቃል ይሞክሩ!';

  @override
  String get sampleBadge => 'ናሙና';

  @override
  String get sampleNotice => 'የናሙና ይዘት — በባህል ባለሙያዎች እየተገመገመ ነው።';

  @override
  String get comingSoonBadge => 'በቅርቡ';

  @override
  String get notInYourLanguage => 'ገና በቋንቋዎ አልተዘጋጀም';

  @override
  String get sourcesTitle => 'ምንጩ';

  @override
  String factCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count እውነታዎች',
      one: '1 እውነታ',
      zero: 'ገና እውነታ የለም',
    );
    return '$_temp0';
  }

  @override
  String get viewAll => 'ሁሉንም ይመልከቱ';

  @override
  String get searchTitle => 'ፈልግ';

  @override
  String get back => 'ተመለስ';

  @override
  String get storiesTitle => 'ታሪኮች';

  @override
  String get storiesSubtitle => 'ስለ ኢትዮጵያ ባህሎች የሥዕል ታሪኮች';

  @override
  String get featuredStories => 'ተመራጭ';

  @override
  String get continueReading => 'ማንበብ ቀጥል';

  @override
  String get favoritesTitle => 'የምወዳቸው';

  @override
  String get newestStories => 'አዳዲስ ታሪኮች';

  @override
  String get readStory => 'አንብብ';

  @override
  String continueFromPage(int page) {
    return 'ቀጥል (ገጽ $page)';
  }

  @override
  String get readAgain => 'እንደገና አንብብ';

  @override
  String agesLabel(int min, int max) {
    return 'ዕድሜ $min–$max';
  }

  @override
  String get whatYoullLearn => 'የምትማረው';

  @override
  String get charactersTitle => 'ገጸ ባሕርያት';

  @override
  String pageOf(int current, int total) {
    return 'ገጽ $current ከ$total';
  }

  @override
  String pagesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ገጾች',
      one: '1 ገጽ',
    );
    return '$_temp0';
  }

  @override
  String get pausedTitle => 'ቆሟል';

  @override
  String get resumeReading => 'ማንበብ ቀጥል';

  @override
  String get exitStoryTitle => 'ታሪኩን ትተዋለህ?';

  @override
  String get exitStoryBody => 'ያለህበትን ገጽ እናስታውሳለን።';

  @override
  String get exitStory => 'ውጣ';

  @override
  String get bookmarkPage => 'ይህን ገጽ ምልክት አድርግ';

  @override
  String get removeBookmark => 'ምልክቱን አስወግድ';

  @override
  String get theEnd => 'መጨረሻ';

  @override
  String get wellDoneReading => 'ጎበዝ! ታሪኩን ጨረስክ።';

  @override
  String get backToStories => 'ወደ ታሪኮች ተመለስ';

  @override
  String get previousPage => 'ቀዳሚ ገጽ';

  @override
  String get nextPage => 'ቀጣይ ገጽ';

  @override
  String get pauseLabel => 'አቁም';

  @override
  String get closeLabel => 'ዝጋ';

  @override
  String get addFavorite => 'ወደምወዳቸው ጨምር';

  @override
  String get removeFavorite => 'ከምወዳቸው አስወግድ';

  @override
  String get searchStoriesHint => 'ታሪኮችን ፈልግ';

  @override
  String get noStoriesYet => 'እዚህ ገና ታሪክ የለም። ተጨማሪ በቅርቡ ይመጣል!';

  @override
  String storyByPage(int page) {
    return 'ገጽ $page';
  }

  @override
  String get playNarration => 'አዳምጥ';

  @override
  String get pauseNarration => 'ንባቡን አቁም';

  @override
  String get replayNarration => 'እንደገና አዳምጥ';

  @override
  String get narrationSpeed => 'የንባብ ፍጥነት';

  @override
  String get narrationLanguage => 'የታሪክ ቋንቋ';

  @override
  String get appLanguage => 'የመተግበሪያው ቋንቋ';

  @override
  String get noNarration => 'በዚህ ገጽ ላይ ትረካ የለም';
}
