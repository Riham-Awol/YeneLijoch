import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_am.dart';
import 'app_localizations_en.dart';
import 'app_localizations_om.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations)!;
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('am'),
    Locale('en'),
    Locale('om'),
  ];

  /// No description provided for @appTitle.
  ///
  /// In en, this message translates to:
  /// **'Little Ethiopia'**
  String get appTitle;

  /// No description provided for @tagline.
  ///
  /// In en, this message translates to:
  /// **'Discover Ethiopia. Experience Our Cultures. Learn Through Stories.'**
  String get tagline;

  /// No description provided for @chooseLanguage.
  ///
  /// In en, this message translates to:
  /// **'Choose your language'**
  String get chooseLanguage;

  /// No description provided for @languageEnglish.
  ///
  /// In en, this message translates to:
  /// **'English'**
  String get languageEnglish;

  /// No description provided for @languageAmharic.
  ///
  /// In en, this message translates to:
  /// **'Amharic'**
  String get languageAmharic;

  /// No description provided for @languageOromo.
  ///
  /// In en, this message translates to:
  /// **'Afaan Oromoo'**
  String get languageOromo;

  /// No description provided for @serverConnected.
  ///
  /// In en, this message translates to:
  /// **'Connected'**
  String get serverConnected;

  /// No description provided for @serverChecking.
  ///
  /// In en, this message translates to:
  /// **'Connecting…'**
  String get serverChecking;

  /// No description provided for @serverOffline.
  ///
  /// In en, this message translates to:
  /// **'We can\'t reach Little Ethiopia right now.'**
  String get serverOffline;

  /// No description provided for @tryAgain.
  ///
  /// In en, this message translates to:
  /// **'Try again'**
  String get tryAgain;

  /// No description provided for @getStarted.
  ///
  /// In en, this message translates to:
  /// **'Get started'**
  String get getStarted;

  /// No description provided for @haveAccount.
  ///
  /// In en, this message translates to:
  /// **'I already have an account'**
  String get haveAccount;

  /// No description provided for @languageTitle.
  ///
  /// In en, this message translates to:
  /// **'Which language should Little Ethiopia speak?'**
  String get languageTitle;

  /// No description provided for @languageSubtitle.
  ///
  /// In en, this message translates to:
  /// **'You can change this any time.'**
  String get languageSubtitle;

  /// No description provided for @continueLabel.
  ///
  /// In en, this message translates to:
  /// **'Continue'**
  String get continueLabel;

  /// No description provided for @consentTitle.
  ///
  /// In en, this message translates to:
  /// **'For parents and guardians'**
  String get consentTitle;

  /// No description provided for @consentIntro.
  ///
  /// In en, this message translates to:
  /// **'Little Ethiopia is made for children aged 3–10. A parent or guardian must create the account.'**
  String get consentIntro;

  /// No description provided for @consentPoint1.
  ///
  /// In en, this message translates to:
  /// **'We only ask for what we need: your name and email, and a nickname and age for each child.'**
  String get consentPoint1;

  /// No description provided for @consentPoint2.
  ///
  /// In en, this message translates to:
  /// **'We never ask for children\'s photos, full names or exact locations.'**
  String get consentPoint2;

  /// No description provided for @consentPoint3.
  ///
  /// In en, this message translates to:
  /// **'You can edit or delete your children\'s profiles at any time.'**
  String get consentPoint3;

  /// No description provided for @consentPoint4.
  ///
  /// In en, this message translates to:
  /// **'Your password is stored securely and never shared.'**
  String get consentPoint4;

  /// No description provided for @consentCheckbox.
  ///
  /// In en, this message translates to:
  /// **'I am the parent or legal guardian, and I agree to the Privacy Notice (version {version}).'**
  String consentCheckbox(String version);

  /// No description provided for @consentContinue.
  ///
  /// In en, this message translates to:
  /// **'I agree, continue'**
  String get consentContinue;

  /// No description provided for @registerTitle.
  ///
  /// In en, this message translates to:
  /// **'Create a parent account'**
  String get registerTitle;

  /// No description provided for @fullNameLabel.
  ///
  /// In en, this message translates to:
  /// **'Full name'**
  String get fullNameLabel;

  /// No description provided for @emailLabel.
  ///
  /// In en, this message translates to:
  /// **'Email'**
  String get emailLabel;

  /// No description provided for @passwordLabel.
  ///
  /// In en, this message translates to:
  /// **'Password'**
  String get passwordLabel;

  /// No description provided for @confirmPasswordLabel.
  ///
  /// In en, this message translates to:
  /// **'Confirm password'**
  String get confirmPasswordLabel;

  /// No description provided for @passwordHint.
  ///
  /// In en, this message translates to:
  /// **'At least 10 characters, with letters and numbers.'**
  String get passwordHint;

  /// No description provided for @createAccount.
  ///
  /// In en, this message translates to:
  /// **'Create account'**
  String get createAccount;

  /// No description provided for @alreadyHaveAccount.
  ///
  /// In en, this message translates to:
  /// **'Already have an account? Sign in'**
  String get alreadyHaveAccount;

  /// No description provided for @showPassword.
  ///
  /// In en, this message translates to:
  /// **'Show password'**
  String get showPassword;

  /// No description provided for @hidePassword.
  ///
  /// In en, this message translates to:
  /// **'Hide password'**
  String get hidePassword;

  /// No description provided for @errorRequired.
  ///
  /// In en, this message translates to:
  /// **'This field is required'**
  String get errorRequired;

  /// No description provided for @errorEmail.
  ///
  /// In en, this message translates to:
  /// **'Enter a valid email address'**
  String get errorEmail;

  /// No description provided for @errorPasswordShort.
  ///
  /// In en, this message translates to:
  /// **'Password must be at least 10 characters'**
  String get errorPasswordShort;

  /// No description provided for @errorPasswordLetterNumber.
  ///
  /// In en, this message translates to:
  /// **'Use both letters and numbers'**
  String get errorPasswordLetterNumber;

  /// No description provided for @errorPasswordMismatch.
  ///
  /// In en, this message translates to:
  /// **'Passwords do not match'**
  String get errorPasswordMismatch;

  /// No description provided for @errorNetwork.
  ///
  /// In en, this message translates to:
  /// **'We can\'t reach Little Ethiopia right now. Check your internet connection.'**
  String get errorNetwork;

  /// No description provided for @errorGeneric.
  ///
  /// In en, this message translates to:
  /// **'Something went wrong. Please try again.'**
  String get errorGeneric;

  /// No description provided for @errorEmailTaken.
  ///
  /// In en, this message translates to:
  /// **'An account with this email already exists.'**
  String get errorEmailTaken;

  /// No description provided for @errorInvalidCredentials.
  ///
  /// In en, this message translates to:
  /// **'Email or password is incorrect.'**
  String get errorInvalidCredentials;

  /// No description provided for @errorRateLimited.
  ///
  /// In en, this message translates to:
  /// **'Too many attempts. Please wait a few minutes and try again.'**
  String get errorRateLimited;

  /// No description provided for @errorInvalidResetCode.
  ///
  /// In en, this message translates to:
  /// **'This code is wrong or has expired.'**
  String get errorInvalidResetCode;

  /// No description provided for @errorConsentOutdated.
  ///
  /// In en, this message translates to:
  /// **'The privacy notice has been updated. Please review it again.'**
  String get errorConsentOutdated;

  /// No description provided for @errorProfileLimit.
  ///
  /// In en, this message translates to:
  /// **'You can\'t add more child profiles.'**
  String get errorProfileLimit;

  /// No description provided for @errorSessionExpired.
  ///
  /// In en, this message translates to:
  /// **'Your session has ended. Please sign in again.'**
  String get errorSessionExpired;

  /// No description provided for @loginTitle.
  ///
  /// In en, this message translates to:
  /// **'Welcome back'**
  String get loginTitle;

  /// No description provided for @signIn.
  ///
  /// In en, this message translates to:
  /// **'Sign in'**
  String get signIn;

  /// No description provided for @forgotPasswordLink.
  ///
  /// In en, this message translates to:
  /// **'Forgot password?'**
  String get forgotPasswordLink;

  /// No description provided for @noAccount.
  ///
  /// In en, this message translates to:
  /// **'New here? Create an account'**
  String get noAccount;

  /// No description provided for @forgotTitle.
  ///
  /// In en, this message translates to:
  /// **'Reset your password'**
  String get forgotTitle;

  /// No description provided for @forgotIntro.
  ///
  /// In en, this message translates to:
  /// **'Enter your email. We\'ll send you a code to reset your password.'**
  String get forgotIntro;

  /// No description provided for @sendCode.
  ///
  /// In en, this message translates to:
  /// **'Send code'**
  String get sendCode;

  /// No description provided for @codeSentInfo.
  ///
  /// In en, this message translates to:
  /// **'If an account exists for {email}, we\'ve sent a code. It expires in 30 minutes.'**
  String codeSentInfo(String email);

  /// No description provided for @resetTitle.
  ///
  /// In en, this message translates to:
  /// **'Enter your code'**
  String get resetTitle;

  /// No description provided for @resetCodeLabel.
  ///
  /// In en, this message translates to:
  /// **'Reset code'**
  String get resetCodeLabel;

  /// No description provided for @newPasswordLabel.
  ///
  /// In en, this message translates to:
  /// **'New password'**
  String get newPasswordLabel;

  /// No description provided for @resetPassword.
  ///
  /// In en, this message translates to:
  /// **'Change password'**
  String get resetPassword;

  /// No description provided for @passwordChanged.
  ///
  /// In en, this message translates to:
  /// **'Your password has been changed. Please sign in.'**
  String get passwordChanged;

  /// No description provided for @haveCode.
  ///
  /// In en, this message translates to:
  /// **'I already have a code'**
  String get haveCode;

  /// No description provided for @whoIsReading.
  ///
  /// In en, this message translates to:
  /// **'Who\'s reading today?'**
  String get whoIsReading;

  /// No description provided for @addProfile.
  ///
  /// In en, this message translates to:
  /// **'Add a child'**
  String get addProfile;

  /// No description provided for @manageProfiles.
  ///
  /// In en, this message translates to:
  /// **'Edit profiles'**
  String get manageProfiles;

  /// No description provided for @done.
  ///
  /// In en, this message translates to:
  /// **'Done'**
  String get done;

  /// No description provided for @signOut.
  ///
  /// In en, this message translates to:
  /// **'Sign out'**
  String get signOut;

  /// No description provided for @noProfilesYet.
  ///
  /// In en, this message translates to:
  /// **'Let\'s create a profile for your child.'**
  String get noProfilesYet;

  /// No description provided for @newProfileTitle.
  ///
  /// In en, this message translates to:
  /// **'New child profile'**
  String get newProfileTitle;

  /// No description provided for @editProfileTitle.
  ///
  /// In en, this message translates to:
  /// **'Edit profile'**
  String get editProfileTitle;

  /// No description provided for @nicknameLabel.
  ///
  /// In en, this message translates to:
  /// **'Nickname'**
  String get nicknameLabel;

  /// No description provided for @nicknameHint.
  ///
  /// In en, this message translates to:
  /// **'Not their full name — a nickname is perfect.'**
  String get nicknameHint;

  /// No description provided for @ageLabel.
  ///
  /// In en, this message translates to:
  /// **'Age'**
  String get ageLabel;

  /// No description provided for @ageYears.
  ///
  /// In en, this message translates to:
  /// **'{age} years'**
  String ageYears(int age);

  /// No description provided for @useBirthDate.
  ///
  /// In en, this message translates to:
  /// **'Enter date of birth instead'**
  String get useBirthDate;

  /// No description provided for @useAge.
  ///
  /// In en, this message translates to:
  /// **'Enter age instead'**
  String get useAge;

  /// No description provided for @birthDateLabel.
  ///
  /// In en, this message translates to:
  /// **'Date of birth'**
  String get birthDateLabel;

  /// No description provided for @pickDate.
  ///
  /// In en, this message translates to:
  /// **'Choose date'**
  String get pickDate;

  /// No description provided for @storyLanguageLabel.
  ///
  /// In en, this message translates to:
  /// **'Story language'**
  String get storyLanguageLabel;

  /// No description provided for @narrationLabel.
  ///
  /// In en, this message translates to:
  /// **'Narration'**
  String get narrationLabel;

  /// No description provided for @narrationAuto.
  ///
  /// In en, this message translates to:
  /// **'Read stories aloud automatically'**
  String get narrationAuto;

  /// No description provided for @narrationOnTap.
  ///
  /// In en, this message translates to:
  /// **'Read aloud when my child taps'**
  String get narrationOnTap;

  /// No description provided for @narrationOff.
  ///
  /// In en, this message translates to:
  /// **'No narration'**
  String get narrationOff;

  /// No description provided for @chooseAvatar.
  ///
  /// In en, this message translates to:
  /// **'Choose an avatar'**
  String get chooseAvatar;

  /// No description provided for @changeAvatar.
  ///
  /// In en, this message translates to:
  /// **'Change'**
  String get changeAvatar;

  /// No description provided for @saveProfile.
  ///
  /// In en, this message translates to:
  /// **'Save'**
  String get saveProfile;

  /// No description provided for @deleteProfile.
  ///
  /// In en, this message translates to:
  /// **'Delete profile'**
  String get deleteProfile;

  /// No description provided for @deleteConfirmTitle.
  ///
  /// In en, this message translates to:
  /// **'Delete {name}\'s profile?'**
  String deleteConfirmTitle(String name);

  /// No description provided for @deleteConfirmBody.
  ///
  /// In en, this message translates to:
  /// **'This can\'t be undone.'**
  String get deleteConfirmBody;

  /// No description provided for @cancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get cancel;

  /// No description provided for @delete.
  ///
  /// In en, this message translates to:
  /// **'Delete'**
  String get delete;

  /// No description provided for @avatarTitle.
  ///
  /// In en, this message translates to:
  /// **'Pick an avatar'**
  String get avatarTitle;

  /// No description provided for @childGreeting.
  ///
  /// In en, this message translates to:
  /// **'Selam, {name}!'**
  String childGreeting(String name);

  /// No description provided for @childComingSoon.
  ///
  /// In en, this message translates to:
  /// **'Stories are on their way! Soon we\'ll explore Ethiopia\'s cultures together here.'**
  String get childComingSoon;

  /// No description provided for @switchProfile.
  ///
  /// In en, this message translates to:
  /// **'Switch profile'**
  String get switchProfile;

  /// No description provided for @editProfileFor.
  ///
  /// In en, this message translates to:
  /// **'Edit {name}'**
  String editProfileFor(String name);

  /// No description provided for @exploreEthiopia.
  ///
  /// In en, this message translates to:
  /// **'Explore Ethiopia'**
  String get exploreEthiopia;

  /// No description provided for @exploreSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Meet the people, places and traditions of Ethiopia.'**
  String get exploreSubtitle;

  /// No description provided for @communitiesTitle.
  ///
  /// In en, this message translates to:
  /// **'Communities'**
  String get communitiesTitle;

  /// No description provided for @categoriesTitle.
  ///
  /// In en, this message translates to:
  /// **'Topics'**
  String get categoriesTitle;

  /// No description provided for @searchHint.
  ///
  /// In en, this message translates to:
  /// **'Search people, places and facts'**
  String get searchHint;

  /// No description provided for @allRegions.
  ///
  /// In en, this message translates to:
  /// **'All regions'**
  String get allRegions;

  /// No description provided for @whereTheyLive.
  ///
  /// In en, this message translates to:
  /// **'Where they live'**
  String get whereTheyLive;

  /// No description provided for @factsTitle.
  ///
  /// In en, this message translates to:
  /// **'Did you know?'**
  String get factsTitle;

  /// No description provided for @relatedCommunities.
  ///
  /// In en, this message translates to:
  /// **'You might also like'**
  String get relatedCommunities;

  /// No description provided for @noResults.
  ///
  /// In en, this message translates to:
  /// **'Nothing found. Try another word!'**
  String get noResults;

  /// No description provided for @sampleBadge.
  ///
  /// In en, this message translates to:
  /// **'Sample'**
  String get sampleBadge;

  /// No description provided for @sampleNotice.
  ///
  /// In en, this message translates to:
  /// **'Sample content — still being reviewed by cultural experts.'**
  String get sampleNotice;

  /// No description provided for @comingSoonBadge.
  ///
  /// In en, this message translates to:
  /// **'Coming soon'**
  String get comingSoonBadge;

  /// No description provided for @notInYourLanguage.
  ///
  /// In en, this message translates to:
  /// **'Not in your language yet'**
  String get notInYourLanguage;

  /// No description provided for @sourcesTitle.
  ///
  /// In en, this message translates to:
  /// **'Where this comes from'**
  String get sourcesTitle;

  /// No description provided for @factCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{No facts yet} =1{1 fact} other{{count} facts}}'**
  String factCount(int count);

  /// No description provided for @viewAll.
  ///
  /// In en, this message translates to:
  /// **'See all'**
  String get viewAll;

  /// No description provided for @searchTitle.
  ///
  /// In en, this message translates to:
  /// **'Search'**
  String get searchTitle;

  /// No description provided for @back.
  ///
  /// In en, this message translates to:
  /// **'Back'**
  String get back;

  /// No description provided for @storiesTitle.
  ///
  /// In en, this message translates to:
  /// **'Stories'**
  String get storiesTitle;

  /// No description provided for @storiesSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Picture stories about Ethiopia\'s cultures'**
  String get storiesSubtitle;

  /// No description provided for @featuredStories.
  ///
  /// In en, this message translates to:
  /// **'Featured'**
  String get featuredStories;

  /// No description provided for @continueReading.
  ///
  /// In en, this message translates to:
  /// **'Continue reading'**
  String get continueReading;

  /// No description provided for @favoritesTitle.
  ///
  /// In en, this message translates to:
  /// **'My favourites'**
  String get favoritesTitle;

  /// No description provided for @newestStories.
  ///
  /// In en, this message translates to:
  /// **'New stories'**
  String get newestStories;

  /// No description provided for @readStory.
  ///
  /// In en, this message translates to:
  /// **'Read'**
  String get readStory;

  /// No description provided for @continueFromPage.
  ///
  /// In en, this message translates to:
  /// **'Continue (page {page})'**
  String continueFromPage(int page);

  /// No description provided for @readAgain.
  ///
  /// In en, this message translates to:
  /// **'Read again'**
  String get readAgain;

  /// No description provided for @agesLabel.
  ///
  /// In en, this message translates to:
  /// **'Ages {min}–{max}'**
  String agesLabel(int min, int max);

  /// No description provided for @whatYoullLearn.
  ///
  /// In en, this message translates to:
  /// **'What you\'ll learn'**
  String get whatYoullLearn;

  /// No description provided for @charactersTitle.
  ///
  /// In en, this message translates to:
  /// **'Characters'**
  String get charactersTitle;

  /// No description provided for @pageOf.
  ///
  /// In en, this message translates to:
  /// **'Page {current} of {total}'**
  String pageOf(int current, int total);

  /// No description provided for @pagesCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 page} other{{count} pages}}'**
  String pagesCount(int count);

  /// No description provided for @pausedTitle.
  ///
  /// In en, this message translates to:
  /// **'Paused'**
  String get pausedTitle;

  /// No description provided for @resumeReading.
  ///
  /// In en, this message translates to:
  /// **'Keep reading'**
  String get resumeReading;

  /// No description provided for @exitStoryTitle.
  ///
  /// In en, this message translates to:
  /// **'Leave the story?'**
  String get exitStoryTitle;

  /// No description provided for @exitStoryBody.
  ///
  /// In en, this message translates to:
  /// **'We\'ll remember the page you are on.'**
  String get exitStoryBody;

  /// No description provided for @exitStory.
  ///
  /// In en, this message translates to:
  /// **'Leave'**
  String get exitStory;

  /// No description provided for @bookmarkPage.
  ///
  /// In en, this message translates to:
  /// **'Bookmark this page'**
  String get bookmarkPage;

  /// No description provided for @removeBookmark.
  ///
  /// In en, this message translates to:
  /// **'Remove bookmark'**
  String get removeBookmark;

  /// No description provided for @theEnd.
  ///
  /// In en, this message translates to:
  /// **'The End'**
  String get theEnd;

  /// No description provided for @wellDoneReading.
  ///
  /// In en, this message translates to:
  /// **'Well done! You finished the story.'**
  String get wellDoneReading;

  /// No description provided for @backToStories.
  ///
  /// In en, this message translates to:
  /// **'Back to stories'**
  String get backToStories;

  /// No description provided for @previousPage.
  ///
  /// In en, this message translates to:
  /// **'Previous page'**
  String get previousPage;

  /// No description provided for @nextPage.
  ///
  /// In en, this message translates to:
  /// **'Next page'**
  String get nextPage;

  /// No description provided for @pauseLabel.
  ///
  /// In en, this message translates to:
  /// **'Pause'**
  String get pauseLabel;

  /// No description provided for @closeLabel.
  ///
  /// In en, this message translates to:
  /// **'Close'**
  String get closeLabel;

  /// No description provided for @addFavorite.
  ///
  /// In en, this message translates to:
  /// **'Add to my favourites'**
  String get addFavorite;

  /// No description provided for @removeFavorite.
  ///
  /// In en, this message translates to:
  /// **'Remove from my favourites'**
  String get removeFavorite;

  /// No description provided for @searchStoriesHint.
  ///
  /// In en, this message translates to:
  /// **'Search stories'**
  String get searchStoriesHint;

  /// No description provided for @noStoriesYet.
  ///
  /// In en, this message translates to:
  /// **'No stories here yet. More are coming soon!'**
  String get noStoriesYet;

  /// No description provided for @storyByPage.
  ///
  /// In en, this message translates to:
  /// **'Page {page}'**
  String storyByPage(int page);

  /// No description provided for @playNarration.
  ///
  /// In en, this message translates to:
  /// **'Listen'**
  String get playNarration;

  /// No description provided for @pauseNarration.
  ///
  /// In en, this message translates to:
  /// **'Pause reading aloud'**
  String get pauseNarration;

  /// No description provided for @replayNarration.
  ///
  /// In en, this message translates to:
  /// **'Listen again'**
  String get replayNarration;

  /// No description provided for @narrationSpeed.
  ///
  /// In en, this message translates to:
  /// **'Reading speed'**
  String get narrationSpeed;

  /// No description provided for @narrationLanguage.
  ///
  /// In en, this message translates to:
  /// **'Story language'**
  String get narrationLanguage;

  /// No description provided for @appLanguage.
  ///
  /// In en, this message translates to:
  /// **'App language'**
  String get appLanguage;

  /// No description provided for @noNarration.
  ///
  /// In en, this message translates to:
  /// **'No narration on this page'**
  String get noNarration;
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['am', 'en', 'om'].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'am':
      return AppLocalizationsAm();
    case 'en':
      return AppLocalizationsEn();
    case 'om':
      return AppLocalizationsOm();
  }

  throw FlutterError(
    'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
