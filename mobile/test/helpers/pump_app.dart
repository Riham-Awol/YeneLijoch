import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:little_ethiopia/app/app.dart';
import 'package:little_ethiopia/core/l10n/locale_controller.dart';
import 'package:little_ethiopia/features/system/data/health_repository.dart';
import 'package:shared_preferences/shared_preferences.dart';

class FakeHealthRepository implements HealthRepository {
  FakeHealthRepository({this.ok = true, this.fail = false});
  final bool ok;
  final bool fail;
  @override
  Future<ApiHealth> check() async {
    if (fail) throw Exception('offline');
    return ApiHealth(ok: ok, version: 'test');
  }
}

/// Pumps the full app with in-memory preferences and fake repositories.
Future<SharedPreferences> pumpApp(
  WidgetTester tester, {
  Map<String, Object> prefs = const {},
  List overrides = const [],
  HealthRepository? health,
}) async {
  SharedPreferences.setMockInitialValues(prefs);
  final instance = await SharedPreferences.getInstance();
  await tester.pumpWidget(ProviderScope(
    overrides: [
      sharedPreferencesProvider.overrideWithValue(instance),
      healthRepositoryProvider.overrideWithValue(health ?? FakeHealthRepository()),
      ...overrides.cast(),
    ],
    child: const LittleEthiopiaApp(),
  ));
  await tester.pumpAndSettle();
  return instance;
}
