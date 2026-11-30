import 'parent.dart';

sealed class AuthState {
  const AuthState();
}

/// Not signed in. [reason] explains why we got here (e.g. the session expired).
class Unauthenticated extends AuthState {
  const Unauthenticated({this.sessionExpired = false});
  final bool sessionExpired;
}

class Authenticated extends AuthState {
  const Authenticated(this.parent);
  final Parent parent;
}
