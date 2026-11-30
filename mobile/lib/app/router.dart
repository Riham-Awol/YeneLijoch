import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../features/auth/application/auth_controller.dart';
import '../features/auth/domain/auth_state.dart';
import '../features/auth/presentation/consent_screen.dart';
import '../features/auth/presentation/forgot_password_screen.dart';
import '../features/auth/presentation/language_screen.dart';
import '../features/auth/presentation/login_screen.dart';
import '../features/auth/presentation/register_screen.dart';
import '../features/auth/presentation/reset_password_screen.dart';
import '../features/child_home/presentation/child_dashboard_screen.dart';
import '../features/library/presentation/category_screens.dart';
import '../features/library/presentation/community_detail_screen.dart';
import '../features/library/presentation/community_list_screen.dart';
import '../features/library/presentation/explore_screen.dart';
import '../features/library/presentation/library_search_screen.dart';
import '../features/stories/presentation/story_detail_screen.dart';
import '../features/stories/presentation/story_library_screen.dart';
import '../features/stories/presentation/story_reader_screen.dart';
import '../features/profiles/application/profiles_controller.dart';
import '../features/profiles/domain/child_profile.dart';
import '../features/profiles/presentation/avatar_picker_screen.dart';
import '../features/profiles/presentation/profile_form_screen.dart';
import '../features/profiles/presentation/profile_select_screen.dart';
import '../features/welcome/presentation/welcome_screen.dart';
import 'routes.dart';
import 'splash_screen.dart';

/// Decides where the user may be, based on sign-in state.
String? authRedirect({
  required AsyncValue<AuthState> auth,
  required AsyncValue<ChildProfile?> activeChild,
  required String location,
}) {
  if (!auth.hasValue) return location == Routes.splash ? null : Routes.splash;
  final state = auth.value;
  final isPublic = Routes.public.contains(location);

  if (state is! Authenticated) {
    if (isPublic) return null;
    final expired = state is Unauthenticated && state.sessionExpired;
    return expired ? Routes.login : Routes.welcome;
  }
  if (isPublic || location == Routes.splash) return Routes.profiles;
  final childArea =
      location == Routes.childHome ||
      location.startsWith(Routes.explore) ||
      location.startsWith(Routes.stories);
  if (childArea && activeChild.hasValue && activeChild.value == null) {
    return Routes.profiles;
  }
  return null;
}

final routerProvider = Provider<GoRouter>((ref) {
  final refresh = ValueNotifier<int>(0);
  ref.listen(authControllerProvider, (_, _) => refresh.value++);
  ref.listen(activeChildProvider, (_, _) => refresh.value++);
  ref.onDispose(refresh.dispose);

  final router = GoRouter(
    initialLocation: Routes.splash,
    refreshListenable: refresh,
    redirect: (context, state) => authRedirect(
      auth: ref.read(authControllerProvider),
      activeChild: ref.read(activeChildProvider),
      location: state.matchedLocation,
    ),
    routes: [
      GoRoute(path: Routes.splash, builder: (_, _) => const SplashScreen()),
      GoRoute(path: Routes.welcome, builder: (_, _) => const WelcomeScreen()),
      GoRoute(path: Routes.language, builder: (_, _) => const LanguageScreen()),
      GoRoute(path: Routes.consent, builder: (_, _) => const ConsentScreen()),
      GoRoute(path: Routes.register, builder: (_, _) => const RegisterScreen()),
      GoRoute(
        path: Routes.login,
        builder: (_, s) =>
            LoginScreen(notice: s.extra is String ? s.extra as String : null),
      ),
      GoRoute(
        path: Routes.forgotPassword,
        builder: (_, _) => const ForgotPasswordScreen(),
      ),
      GoRoute(
        path: Routes.resetPassword,
        builder: (_, s) => ResetPasswordScreen(
          email: s.extra is String ? s.extra as String : '',
        ),
      ),
      GoRoute(
        path: Routes.profiles,
        builder: (_, _) => const ProfileSelectScreen(),
      ),
      GoRoute(
        path: Routes.newProfile,
        builder: (_, _) => const ProfileFormScreen(),
      ),
      GoRoute(
        path: Routes.avatarPicker,
        builder: (_, s) => AvatarPickerScreen(selected: s.extra as String?),
      ),
      GoRoute(
        path: '/profiles/:id/edit',
        builder: (_, s) {
          final fromExtra = s.extra is ChildProfile
              ? s.extra as ChildProfile
              : null;
          final id = s.pathParameters['id'];
          final existing =
              fromExtra ??
              ref
                  .read(profilesControllerProvider)
                  .value
                  ?.where((c) => c.id == id)
                  .firstOrNull;
          return existing == null
              ? const ProfileSelectScreen()
              : ProfileFormScreen(existing: existing);
        },
      ),
      GoRoute(
        path: Routes.childHome,
        builder: (_, _) => const ChildDashboardScreen(),
      ),
      GoRoute(path: Routes.explore, builder: (_, _) => const ExploreScreen()),
      GoRoute(
        path: Routes.libraryCommunities,
        builder: (_, s) => CommunityListScreen(
          regionId: s.uri.queryParameters['region'],
          categoryId: s.uri.queryParameters['category'],
        ),
      ),
      GoRoute(
        path: '/explore/communities/:slug',
        builder: (_, s) =>
            CommunityDetailScreen(slug: s.pathParameters['slug']!),
      ),
      GoRoute(
        path: Routes.libraryCategories,
        builder: (_, _) => const CategoryListScreen(),
      ),
      GoRoute(
        path: '/explore/topics/:slug',
        builder: (_, s) => CategoryDetailScreen(
          slug: s.pathParameters['slug']!,
          communityId: s.uri.queryParameters['community'],
        ),
      ),
      GoRoute(
        path: Routes.stories,
        builder: (_, _) => const StoryLibraryScreen(),
      ),
      GoRoute(
        path: '/stories/:slug',
        builder: (_, s) => StoryDetailScreen(slug: s.pathParameters['slug']!),
      ),
      GoRoute(
        path: '/stories/:slug/read',
        builder: (_, s) => StoryReaderScreen(
          slug: s.pathParameters['slug']!,
          startPage: int.tryParse(s.uri.queryParameters['page'] ?? '') ?? 1,
        ),
      ),
      GoRoute(
        path: Routes.librarySearch,
        builder: (_, s) =>
            LibrarySearchScreen(query: s.uri.queryParameters['q'] ?? ''),
      ),
    ],
  );
  ref.onDispose(router.dispose);
  return router;
});
