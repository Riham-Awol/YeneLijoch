/// Build-time configuration, injected with:
///   flutter run --dart-define-from-file=env/development.json
/// Never put secrets here: values are compiled into the app.
enum AppEnvironment { development, production }

class AppConfig {
  const AppConfig({required this.environment, required this.apiBaseUrl});

  factory AppConfig.fromEnvironment() {
    const env = String.fromEnvironment('APP_ENV', defaultValue: 'development');
    const url = String.fromEnvironment(
      'API_BASE_URL',
      defaultValue: 'http://10.0.2.2:4000/api/v1',
    );
    return AppConfig(
      environment: env == 'production'
          ? AppEnvironment.production
          : AppEnvironment.development,
      apiBaseUrl: url.endsWith('/') ? url.substring(0, url.length - 1) : url,
    );
  }

  final AppEnvironment environment;
  final String apiBaseUrl;

  bool get isProduction => environment == AppEnvironment.production;
}
