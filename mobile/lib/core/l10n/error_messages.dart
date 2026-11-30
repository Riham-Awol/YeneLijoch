import '../../l10n/app_localizations.dart';
import '../network/api_exception.dart';

/// Turns an API failure into a message in the user's language.
String localizedError(AppLocalizations t, Object error) {
  if (error is! ApiException) return t.errorGeneric;
  if (error.isNetwork) return t.errorNetwork;
  return switch (error.code) {
    'EMAIL_TAKEN' => t.errorEmailTaken,
    'INVALID_CREDENTIALS' => t.errorInvalidCredentials,
    'RATE_LIMITED' => t.errorRateLimited,
    'INVALID_RESET_CODE' => t.errorInvalidResetCode,
    'CONSENT_OUTDATED' => t.errorConsentOutdated,
    'PROFILE_LIMIT_REACHED' => t.errorProfileLimit,
    'SESSION_REVOKED' || 'INVALID_REFRESH_TOKEN' => t.errorSessionExpired,
    _ =>
      error.statusCode == 422 && error.fieldErrors.isNotEmpty
          ? error.fieldErrors.values.first
          : t.errorGeneric,
  };
}
