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
  static const explore = '/explore';
  static const libraryCommunities = '/explore/communities';
  static String libraryCommunity(String slug) => '/explore/communities/$slug';
  static const libraryCategories = '/explore/topics';
  static String libraryCategory(String slug, {String? communityId}) =>
      '/explore/topics/$slug${communityId == null ? '' : '?community=$communityId'}';
  static const librarySearch = '/explore/search';
  static const stories = '/stories';
  static String storyDetail(String slug) => '/stories/$slug';
  static String storyReader(String slug, {int page = 1}) =>
      '/stories/$slug/read?page=$page';

  /// Reachable without signing in.
  static const public = {
    welcome,
    language,
    consent,
    register,
    login,
    forgotPassword,
    resetPassword,
  };
}
