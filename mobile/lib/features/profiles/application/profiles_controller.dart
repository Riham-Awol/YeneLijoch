import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_client.dart';
import '../../auth/application/auth_controller.dart';
import '../../auth/domain/auth_state.dart';
import '../data/profiles_repository.dart';
import '../domain/child_profile.dart';

final profilesRepositoryProvider = Provider(
  (ref) => ProfilesRepository(ref.watch(dioProvider)),
);

/// The signed-in parent's child profiles.
class ProfilesController extends AsyncNotifier<List<ChildProfile>> {
  @override
  Future<List<ChildProfile>> build() async {
    final auth = ref.watch(authControllerProvider).value;
    if (auth is! Authenticated) return const [];
    return ref.read(profilesRepositoryProvider).list();
  }

  Future<ChildProfile> create(ChildProfileInput input) async {
    final child = await ref.read(profilesRepositoryProvider).create(input);
    state = AsyncData([...?state.value, child]);
    return child;
  }

  Future<ChildProfile> updateProfile(String id, ChildProfileInput input) async {
    final child = await ref.read(profilesRepositoryProvider).update(id, input);
    state = AsyncData([
      for (final c in state.value ?? const <ChildProfile>[])
        c.id == id ? child : c,
    ]);
    if (ref.read(activeChildProvider).value?.id == id) {
      ref.read(activeChildProvider.notifier).set(child);
    }
    return child;
  }

  Future<void> delete(String id) async {
    await ref.read(profilesRepositoryProvider).delete(id);
    state = AsyncData([
      for (final c in state.value ?? const <ChildProfile>[])
        if (c.id != id) c,
    ]);
    if (ref.read(activeChildProvider).value?.id == id) {
      ref.read(activeChildProvider.notifier).set(null);
    }
  }
}

final profilesControllerProvider =
    AsyncNotifierProvider<ProfilesController, List<ChildProfile>>(
      ProfilesController.new,
    );

/// The child currently using the app on this device (stored server-side on this device's session).
class ActiveChildController extends AsyncNotifier<ChildProfile?> {
  @override
  Future<ChildProfile?> build() async {
    final auth = ref.watch(authControllerProvider).value;
    if (auth is! Authenticated) return null;
    return ref.read(profilesRepositoryProvider).active();
  }

  Future<ChildProfile> activate(String id) async {
    final child = await ref.read(profilesRepositoryProvider).activate(id);
    state = AsyncData(child);
    return child;
  }

  /// Leave the child area and go back to profile selection.
  Future<void> clear() async {
    state = const AsyncData(null);
    await ref.read(profilesRepositoryProvider).clearActive();
  }

  void set(ChildProfile? child) => state = AsyncData(child);
}

final activeChildProvider =
    AsyncNotifierProvider<ActiveChildController, ChildProfile?>(
      ActiveChildController.new,
    );
