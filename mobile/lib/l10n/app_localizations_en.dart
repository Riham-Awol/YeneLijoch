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

  @override
  String get getStarted => 'Get started';

  @override
  String get haveAccount => 'I already have an account';

  @override
  String get languageTitle => 'Which language should Little Ethiopia speak?';

  @override
  String get languageSubtitle => 'You can change this any time.';

  @override
  String get continueLabel => 'Continue';

  @override
  String get consentTitle => 'For parents and guardians';

  @override
  String get consentIntro =>
      'Little Ethiopia is made for children aged 3–10. A parent or guardian must create the account.';

  @override
  String get consentPoint1 =>
      'We only ask for what we need: your name and email, and a nickname and age for each child.';

  @override
  String get consentPoint2 =>
      'We never ask for children\'s photos, full names or exact locations.';

  @override
  String get consentPoint3 =>
      'You can edit or delete your children\'s profiles at any time.';

  @override
  String get consentPoint4 =>
      'Your password is stored securely and never shared.';

  @override
  String consentCheckbox(String version) {
    return 'I am the parent or legal guardian, and I agree to the Privacy Notice (version $version).';
  }

  @override
  String get consentContinue => 'I agree, continue';

  @override
  String get registerTitle => 'Create a parent account';

  @override
  String get fullNameLabel => 'Full name';

  @override
  String get emailLabel => 'Email';

  @override
  String get passwordLabel => 'Password';

  @override
  String get confirmPasswordLabel => 'Confirm password';

  @override
  String get passwordHint =>
      'At least 10 characters, with letters and numbers.';

  @override
  String get createAccount => 'Create account';

  @override
  String get alreadyHaveAccount => 'Already have an account? Sign in';

  @override
  String get showPassword => 'Show password';

  @override
  String get hidePassword => 'Hide password';

  @override
  String get errorRequired => 'This field is required';

  @override
  String get errorEmail => 'Enter a valid email address';

  @override
  String get errorPasswordShort => 'Password must be at least 10 characters';

  @override
  String get errorPasswordLetterNumber => 'Use both letters and numbers';

  @override
  String get errorPasswordMismatch => 'Passwords do not match';

  @override
  String get errorNetwork =>
      'We can\'t reach Little Ethiopia right now. Check your internet connection.';

  @override
  String get errorGeneric => 'Something went wrong. Please try again.';

  @override
  String get errorEmailTaken => 'An account with this email already exists.';

  @override
  String get errorInvalidCredentials => 'Email or password is incorrect.';

  @override
  String get errorRateLimited =>
      'Too many attempts. Please wait a few minutes and try again.';

  @override
  String get errorInvalidResetCode => 'This code is wrong or has expired.';

  @override
  String get errorConsentOutdated =>
      'The privacy notice has been updated. Please review it again.';

  @override
  String get errorProfileLimit => 'You can\'t add more child profiles.';

  @override
  String get errorSessionExpired =>
      'Your session has ended. Please sign in again.';

  @override
  String get loginTitle => 'Welcome back';

  @override
  String get signIn => 'Sign in';

  @override
  String get forgotPasswordLink => 'Forgot password?';

  @override
  String get noAccount => 'New here? Create an account';

  @override
  String get forgotTitle => 'Reset your password';

  @override
  String get forgotIntro =>
      'Enter your email. We\'ll send you a code to reset your password.';

  @override
  String get sendCode => 'Send code';

  @override
  String codeSentInfo(String email) {
    return 'If an account exists for $email, we\'ve sent a code. It expires in 30 minutes.';
  }

  @override
  String get resetTitle => 'Enter your code';

  @override
  String get resetCodeLabel => 'Reset code';

  @override
  String get newPasswordLabel => 'New password';

  @override
  String get resetPassword => 'Change password';

  @override
  String get passwordChanged =>
      'Your password has been changed. Please sign in.';

  @override
  String get haveCode => 'I already have a code';

  @override
  String get whoIsReading => 'Who\'s reading today?';

  @override
  String get addProfile => 'Add a child';

  @override
  String get manageProfiles => 'Edit profiles';

  @override
  String get done => 'Done';

  @override
  String get signOut => 'Sign out';

  @override
  String get noProfilesYet => 'Let\'s create a profile for your child.';

  @override
  String get newProfileTitle => 'New child profile';

  @override
  String get editProfileTitle => 'Edit profile';

  @override
  String get nicknameLabel => 'Nickname';

  @override
  String get nicknameHint => 'Not their full name — a nickname is perfect.';

  @override
  String get ageLabel => 'Age';

  @override
  String ageYears(int age) {
    return '$age years';
  }

  @override
  String get useBirthDate => 'Enter date of birth instead';

  @override
  String get useAge => 'Enter age instead';

  @override
  String get birthDateLabel => 'Date of birth';

  @override
  String get pickDate => 'Choose date';

  @override
  String get storyLanguageLabel => 'Story language';

  @override
  String get narrationLabel => 'Narration';

  @override
  String get narrationAuto => 'Read stories aloud automatically';

  @override
  String get narrationOnTap => 'Read aloud when my child taps';

  @override
  String get narrationOff => 'No narration';

  @override
  String get chooseAvatar => 'Choose an avatar';

  @override
  String get changeAvatar => 'Change';

  @override
  String get saveProfile => 'Save';

  @override
  String get deleteProfile => 'Delete profile';

  @override
  String deleteConfirmTitle(String name) {
    return 'Delete $name\'s profile?';
  }

  @override
  String get deleteConfirmBody => 'This can\'t be undone.';

  @override
  String get cancel => 'Cancel';

  @override
  String get delete => 'Delete';

  @override
  String get avatarTitle => 'Pick an avatar';

  @override
  String childGreeting(String name) {
    return 'Selam, $name!';
  }

  @override
  String get childComingSoon =>
      'Stories are on their way! Soon we\'ll explore Ethiopia\'s cultures together here.';

  @override
  String get switchProfile => 'Switch profile';

  @override
  String editProfileFor(String name) {
    return 'Edit $name';
  }

  @override
  String get exploreEthiopia => 'Explore Ethiopia';

  @override
  String get exploreSubtitle =>
      'Meet the people, places and traditions of Ethiopia.';

  @override
  String get communitiesTitle => 'Communities';

  @override
  String get categoriesTitle => 'Topics';

  @override
  String get searchHint => 'Search people, places and facts';

  @override
  String get allRegions => 'All regions';

  @override
  String get whereTheyLive => 'Where they live';

  @override
  String get factsTitle => 'Did you know?';

  @override
  String get relatedCommunities => 'You might also like';

  @override
  String get noResults => 'Nothing found. Try another word!';

  @override
  String get sampleBadge => 'Sample';

  @override
  String get sampleNotice =>
      'Sample content — still being reviewed by cultural experts.';

  @override
  String get comingSoonBadge => 'Coming soon';

  @override
  String get notInYourLanguage => 'Not in your language yet';

  @override
  String get sourcesTitle => 'Where this comes from';

  @override
  String factCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count facts',
      one: '1 fact',
      zero: 'No facts yet',
    );
    return '$_temp0';
  }

  @override
  String get viewAll => 'See all';

  @override
  String get searchTitle => 'Search';

  @override
  String get back => 'Back';

  @override
  String get storiesTitle => 'Stories';

  @override
  String get storiesSubtitle => 'Picture stories about Ethiopia\'s cultures';

  @override
  String get featuredStories => 'Featured';

  @override
  String get continueReading => 'Continue reading';

  @override
  String get favoritesTitle => 'My favourites';

  @override
  String get newestStories => 'New stories';

  @override
  String get readStory => 'Read';

  @override
  String continueFromPage(int page) {
    return 'Continue (page $page)';
  }

  @override
  String get readAgain => 'Read again';

  @override
  String agesLabel(int min, int max) {
    return 'Ages $min–$max';
  }

  @override
  String get whatYoullLearn => 'What you\'ll learn';

  @override
  String get charactersTitle => 'Characters';

  @override
  String pageOf(int current, int total) {
    return 'Page $current of $total';
  }

  @override
  String pagesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count pages',
      one: '1 page',
    );
    return '$_temp0';
  }

  @override
  String get pausedTitle => 'Paused';

  @override
  String get resumeReading => 'Keep reading';

  @override
  String get exitStoryTitle => 'Leave the story?';

  @override
  String get exitStoryBody => 'We\'ll remember the page you are on.';

  @override
  String get exitStory => 'Leave';

  @override
  String get bookmarkPage => 'Bookmark this page';

  @override
  String get removeBookmark => 'Remove bookmark';

  @override
  String get theEnd => 'The End';

  @override
  String get wellDoneReading => 'Well done! You finished the story.';

  @override
  String get backToStories => 'Back to stories';

  @override
  String get previousPage => 'Previous page';

  @override
  String get nextPage => 'Next page';

  @override
  String get pauseLabel => 'Pause';

  @override
  String get closeLabel => 'Close';

  @override
  String get addFavorite => 'Add to my favourites';

  @override
  String get removeFavorite => 'Remove from my favourites';

  @override
  String get searchStoriesHint => 'Search stories';

  @override
  String get noStoriesYet => 'No stories here yet. More are coming soon!';

  @override
  String storyByPage(int page) {
    return 'Page $page';
  }

  @override
  String get playNarration => 'Listen';

  @override
  String get pauseNarration => 'Pause reading aloud';

  @override
  String get replayNarration => 'Listen again';

  @override
  String get narrationSpeed => 'Reading speed';

  @override
  String get narrationLanguage => 'Story language';

  @override
  String get appLanguage => 'App language';

  @override
  String get noNarration => 'No narration on this page';
}
