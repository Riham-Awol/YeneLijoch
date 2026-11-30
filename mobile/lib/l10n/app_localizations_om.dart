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

  @override
  String get getStarted => 'Haa jalqabnu';

  @override
  String get haveAccount => 'Herrega qaba';

  @override
  String get languageTitle => 'Little Ethiopia afaan kamiin haa dubbatu?';

  @override
  String get languageSubtitle => 'Yeroo barbaadde jijjiiruu dandeessa.';

  @override
  String get continueLabel => 'Itti fufi';

  @override
  String get consentTitle => 'Maatii fi guddiftootaaf';

  @override
  String get consentIntro =>
      'Little Ethiopia ijoollee umuriin isaanii waggaa 3 hanga 10 ta\'aniif kan qophaa\'edha. Herrega kana kan banu maatii ykn guddisaa qofa ta\'uu qaba.';

  @override
  String get consentPoint1 =>
      'Waan nu barbaachisu qofa gaafanna: maqaa fi imeelii kee, akkasumas tokkoo tokkoo daa\'imaaf maqaa masoo fi umurii.';

  @override
  String get consentPoint2 =>
      'Suuraa, maqaa guutuu ykn bakka jireenyaa daa\'immanii gonkumaa hin gaafannu.';

  @override
  String get consentPoint3 =>
      'Odeeffannoo daa\'imman keetii yeroo kamiyyuu sirreessuu ykn haquu dandeessa.';

  @override
  String get consentPoint4 =>
      'Jechi darbii kee haala nageenya qabuun kuufama; namaaf hin kennamu.';

  @override
  String consentCheckbox(String version) {
    return 'Ani maatii ykn guddisaa seeraa ti; Beeksisa Dhuunfaa (lakk. $version) nan fudhadha.';
  }

  @override
  String get consentContinue => 'Nan fudhadha, itti fufi';

  @override
  String get registerTitle => 'Herrega maatii bani';

  @override
  String get fullNameLabel => 'Maqaa guutuu';

  @override
  String get emailLabel => 'Imeelii';

  @override
  String get passwordLabel => 'Jecha darbii';

  @override
  String get confirmPasswordLabel => 'Jecha darbii mirkaneessi';

  @override
  String get passwordHint =>
      'Yoo xiqqaate qubee 10, qubee fi lakkoofsa of keessaa qabu.';

  @override
  String get createAccount => 'Herrega bani';

  @override
  String get alreadyHaveAccount => 'Herrega qabdaa? Seeni';

  @override
  String get showPassword => 'Jecha darbii agarsiisi';

  @override
  String get hidePassword => 'Jecha darbii dhoksi';

  @override
  String get errorRequired => 'Kun barbaachisaadha';

  @override
  String get errorEmail => 'Teessoo imeelii sirrii galchi';

  @override
  String get errorPasswordShort =>
      'Jechi darbii yoo xiqqaate qubee 10 qabaachuu qaba';

  @override
  String get errorPasswordLetterNumber =>
      'Qubee fi lakkoofsa lamaanuu fayyadami';

  @override
  String get errorPasswordMismatch => 'Jechoonni darbii wal hin simne';

  @override
  String get errorNetwork =>
      'Amma Little Ethiopia waliin walqunnamuu hin dandeenye. Interneetii kee mirkaneessi.';

  @override
  String get errorGeneric => 'Rakkoon uumameera. Maaloo irra deebi\'ii yaali.';

  @override
  String get errorEmailTaken => 'Imeelii kanaan herregni duraan jira.';

  @override
  String get errorInvalidCredentials =>
      'Imeeliin ykn jechi darbii sirrii miti.';

  @override
  String get errorRateLimited =>
      'Yaaliin baay\'een taasifameera. Daqiiqaa muraasa booda irra deebi\'ii yaali.';

  @override
  String get errorInvalidResetCode =>
      'Koodiin kun sirrii miti ykn yeroon isaa darbeera.';

  @override
  String get errorConsentOutdated =>
      'Beeksisni dhuunfaa haaromfameera. Maaloo irra deebi\'ii ilaali.';

  @override
  String get errorProfileLimit =>
      'Odeeffannoo daa\'imaa dabalataa uumuu hin dandeessu.';

  @override
  String get errorSessionExpired =>
      'Yeroon seenaa kee xumurameera. Maaloo irra deebi\'ii seeni.';

  @override
  String get loginTitle => 'Baga deebitee dhufte';

  @override
  String get signIn => 'Seeni';

  @override
  String get forgotPasswordLink => 'Jecha darbii irraanfattee?';

  @override
  String get noAccount => 'Haaraa dha? Herrega bani';

  @override
  String get forgotTitle => 'Jecha darbii kee haaromsi';

  @override
  String get forgotIntro =>
      'Imeelii kee galchi. Jecha darbii kee haaromsuuf koodii siif ergina.';

  @override
  String get sendCode => 'Koodii ergi';

  @override
  String codeSentInfo(String email) {
    return 'Yoo $email\'n herregni jiraate, koodii ergineerra. Koodiin daqiiqaa 30 keessatti yeroon isaa darba.';
  }

  @override
  String get resetTitle => 'Koodii galchi';

  @override
  String get resetCodeLabel => 'Koodii haaromsaa';

  @override
  String get newPasswordLabel => 'Jecha darbii haaraa';

  @override
  String get resetPassword => 'Jecha darbii jijjiiri';

  @override
  String get passwordChanged => 'Jechi darbii kee jijjiirameera. Maaloo seeni.';

  @override
  String get haveCode => 'Koodii qaba';

  @override
  String get whoIsReading => 'Har\'a eenyutu dubbisa?';

  @override
  String get addProfile => 'Daa\'ima dabali';

  @override
  String get manageProfiles => 'Odeeffannoo sirreessi';

  @override
  String get done => 'Xumurameera';

  @override
  String get signOut => 'Ba\'i';

  @override
  String get noProfilesYet => 'Daa\'ima keetiif odeeffannoo haa uumnu.';

  @override
  String get newProfileTitle => 'Odeeffannoo daa\'imaa haaraa';

  @override
  String get editProfileTitle => 'Odeeffannoo sirreessi';

  @override
  String get nicknameLabel => 'Maqaa masoo';

  @override
  String get nicknameHint => 'Maqaa guutuu hin barbaachisu — maqaa masoo gaha.';

  @override
  String get ageLabel => 'Umurii';

  @override
  String ageYears(int age) {
    return 'Waggaa $age';
  }

  @override
  String get useBirthDate => 'Bakka kanaa guyyaa dhalootaa galchi';

  @override
  String get useAge => 'Bakka kanaa umurii galchi';

  @override
  String get birthDateLabel => 'Guyyaa dhalootaa';

  @override
  String get pickDate => 'Guyyaa filadhu';

  @override
  String get storyLanguageLabel => 'Afaan seenaa';

  @override
  String get narrationLabel => 'Sagaleen dubbisuu';

  @override
  String get narrationAuto => 'Seenaa ofumaan sagaleen dubbisi';

  @override
  String get narrationOnTap => 'Yeroo daa\'imni tuqu sagaleen dubbisi';

  @override
  String get narrationOff => 'Sagalee malee';

  @override
  String get chooseAvatar => 'Fakkii filadhu';

  @override
  String get changeAvatar => 'Jijjiiri';

  @override
  String get saveProfile => 'Olkaa\'i';

  @override
  String get deleteProfile => 'Odeeffannoo haqi';

  @override
  String deleteConfirmTitle(String name) {
    return 'Odeeffannoon $name haa haqamu?';
  }

  @override
  String get deleteConfirmBody => 'Kun deebi\'ee hin argamu.';

  @override
  String get cancel => 'Dhiisi';

  @override
  String get delete => 'Haqi';

  @override
  String get avatarTitle => 'Fakkii filadhu';

  @override
  String childGreeting(String name) {
    return 'Akkam, $name!';
  }

  @override
  String get childComingSoon =>
      'Seenaawwan dhufaa jiru! Dhiyootti asitti aadaa Itoophiyaa waliin ni qoranna.';

  @override
  String get switchProfile => 'Odeeffannoo jijjiiri';

  @override
  String editProfileFor(String name) {
    return '$name sirreessi';
  }

  @override
  String get exploreEthiopia => 'Itoophiyaa haa qorannu';

  @override
  String get exploreSubtitle =>
      'Ummata, bakkeewwan fi aadaa Itoophiyaa haa beeknu.';

  @override
  String get communitiesTitle => 'Hawaasota';

  @override
  String get categoriesTitle => 'Mata-dureewwan';

  @override
  String get searchHint => 'Ummata, bakka fi dhugaa barbaadi';

  @override
  String get allRegions => 'Naannolee hunda';

  @override
  String get whereTheyLive => 'Bakka jiraatan';

  @override
  String get factsTitle => 'Beektaa?';

  @override
  String get relatedCommunities => 'Kanas jaallachuu dandeessa';

  @override
  String get noResults => 'Homtuu hin argamne. Jecha biraa yaali!';

  @override
  String get sampleBadge => 'Fakkeenya';

  @override
  String get sampleNotice =>
      'Qabiyyee fakkeenyaa — ogeeyyii aadaatiin gamaaggamamaa jira.';

  @override
  String get comingSoonBadge => 'Dhiyootti';

  @override
  String get notInYourLanguage => 'Ammaaf afaan keetiin hin jiru';

  @override
  String get sourcesTitle => 'Maddi isaa';

  @override
  String factCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Dhugaawwan $count',
      one: 'Dhugaa 1',
      zero: 'Ammaaf dhugaan hin jiru',
    );
    return '$_temp0';
  }

  @override
  String get viewAll => 'Hunda ilaali';

  @override
  String get searchTitle => 'Barbaadi';

  @override
  String get back => 'Duubatti';

  @override
  String get storiesTitle => 'Seenaawwan';

  @override
  String get storiesSubtitle => 'Seenaawwan fakkii aadaa Itoophiyaa';

  @override
  String get featuredStories => 'Filatamoo';

  @override
  String get continueReading => 'Dubbisuu itti fufi';

  @override
  String get favoritesTitle => 'Kan ani jaalladhu';

  @override
  String get newestStories => 'Seenaawwan haaraa';

  @override
  String get readStory => 'Dubbisi';

  @override
  String continueFromPage(int page) {
    return 'Itti fufi (fuula $page)';
  }

  @override
  String get readAgain => 'Irra deebi\'ii dubbisi';

  @override
  String agesLabel(int min, int max) {
    return 'Umurii $min–$max';
  }

  @override
  String get whatYoullLearn => 'Waan barattu';

  @override
  String get charactersTitle => 'Qooda fudhattoota';

  @override
  String pageOf(int current, int total) {
    return 'Fuula $current kan $total';
  }

  @override
  String pagesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Fuulota $count',
      one: 'Fuula 1',
    );
    return '$_temp0';
  }

  @override
  String get pausedTitle => 'Dhaabbateera';

  @override
  String get resumeReading => 'Dubbisuu itti fufi';

  @override
  String get exitStoryTitle => 'Seenaa kana dhiistaa?';

  @override
  String get exitStoryBody => 'Fuula irra jirtu ni yaadanna.';

  @override
  String get exitStory => 'Ba\'i';

  @override
  String get bookmarkPage => 'Fuula kana mallatteessi';

  @override
  String get removeBookmark => 'Mallattoo haqi';

  @override
  String get theEnd => 'Xumura';

  @override
  String get wellDoneReading => 'Baay\'ee gaarii! Seenaa xumurteetta.';

  @override
  String get backToStories => 'Gara seenaawwaniitti deebi\'i';

  @override
  String get previousPage => 'Fuula duraa';

  @override
  String get nextPage => 'Fuula itti aanu';

  @override
  String get pauseLabel => 'Dhaabi';

  @override
  String get closeLabel => 'Cufi';

  @override
  String get addFavorite => 'Kan ani jaalladhutti dabali';

  @override
  String get removeFavorite => 'Kan ani jaalladhu irraa haqi';

  @override
  String get searchStoriesHint => 'Seenaawwan barbaadi';

  @override
  String get noStoriesYet =>
      'Ammaaf seenaan asii hin jiru. Dabalataan dhiyootti dhufa!';

  @override
  String storyByPage(int page) {
    return 'Fuula $page';
  }

  @override
  String get playNarration => 'Dhaggeeffadhu';

  @override
  String get pauseNarration => 'Dubbisuu dhaabi';

  @override
  String get replayNarration => 'Irra deebi\'ii dhaggeeffadhu';

  @override
  String get narrationSpeed => 'Saffisa dubbisuu';

  @override
  String get narrationLanguage => 'Afaan seenaa';

  @override
  String get appLanguage => 'Afaan appilikeeshinii';

  @override
  String get noNarration => 'Fuula kana irratti sagaleen hin jiru';
}
