import '../../l10n/app_localizations.dart';

/// Client-side checks that mirror the API rules (the API re-validates everything).
class Validators {
  Validators(this.t);
  final AppLocalizations t;

  static final _email = RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$');

  String? required(String? v) =>
      (v == null || v.trim().isEmpty) ? t.errorRequired : null;

  String? email(String? v) {
    if (v == null || v.trim().isEmpty) return t.errorRequired;
    return _email.hasMatch(v.trim()) ? null : t.errorEmail;
  }

  String? newPassword(String? v) {
    if (v == null || v.isEmpty) return t.errorRequired;
    if (v.length < 10) return t.errorPasswordShort;
    if (!RegExp('[A-Za-z]').hasMatch(v) || !RegExp('[0-9]').hasMatch(v)) {
      return t.errorPasswordLetterNumber;
    }
    return null;
  }

  String? Function(String?) matches(String Function() other) => (v) {
    if (v == null || v.isEmpty) return t.errorRequired;
    return v == other() ? null : t.errorPasswordMismatch;
  };
}
