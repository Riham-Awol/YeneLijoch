import 'package:flutter_test/flutter_test.dart';
import 'package:little_ethiopia/core/config/app_config.dart';
import 'package:little_ethiopia/core/l10n/app_locales.dart';

void main() {
  test('defaults to the development API for the Android emulator', () {
    final config = AppConfig.fromEnvironment();
    expect(config.environment, AppEnvironment.development);
    expect(config.apiBaseUrl, 'http://10.0.2.2:4000/api/v1');
  });

  test('language codes map to supported locales with English fallback', () {
    expect(AppLanguage.fromCode('om'), AppLanguage.om);
    expect(AppLanguage.fromCode('am').locale.languageCode, 'am');
    expect(AppLanguage.fromCode('xx'), AppLanguage.en);
  });
}
