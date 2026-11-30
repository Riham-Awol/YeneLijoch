/// All route paths in one place.
abstract final class Routes {
  static const splash = '/splash';
  static const welcome = '/';
  static const language = '/language';
  static const consent = '/consent';
  static const register = '/register';
  static const login = '/login';
  static const forgotPassword = '/forgot-password';
  static const resetPassword = '/reset-password';
  static const profiles = '/profiles';
  static const newProfile = '/profiles/new';
  static const avatarPicker = '/profiles/avatar';
  static String editProfile(String id) => '/profiles/$id/edit';
  static const childHome = '/child';

  /// Reachable without signing in.
  static const public = {welcome, language, consent, register, login, forgotPassword, resetPassword};
}
