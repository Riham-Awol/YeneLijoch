import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../features/welcome/presentation/welcome_screen.dart';

final routerProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    initialLocation: WelcomeScreen.routePath,
    routes: [
      GoRoute(path: WelcomeScreen.routePath, builder: (context, state) => const WelcomeScreen()),
    ],
  );
});
