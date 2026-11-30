import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'app_locales.dart';

/// Overridden in main() with the real instance.
final sharedPreferencesProvider = Provider<SharedPreferences>(
  (ref) => throw UnimplementedError('SharedPreferences not initialised'),
);

/// The app's UI language, remembered between launches.
class LocaleController extends Notifier<AppLanguage> {
  static const _key = 'app.language';

  @override
  AppLanguage build() => AppLanguage.fromCode(
    ref.watch(sharedPreferencesProvider).getString(_key),
  );

  Future<void> set(AppLanguage language) async {
    state = language;
    await ref.read(sharedPreferencesProvider).setString(_key, language.code);
  }
}

final localeControllerProvider =
    NotifierProvider<LocaleController, AppLanguage>(LocaleController.new);
