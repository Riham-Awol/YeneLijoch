import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../app/routes.dart';
import '../../../core/l10n/error_messages.dart';
import '../../../core/l10n/locale_controller.dart';
import '../../../core/l10n/validators.dart';
import '../../../core/network/api_exception.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/widgets/app_button.dart';
import '../../../core/widgets/app_page.dart';
import '../../../core/widgets/app_text_field.dart';
import '../../../core/widgets/error_banner.dart';
import '../../../l10n/app_localizations.dart';
import '../application/auth_controller.dart';

class RegisterScreen extends ConsumerStatefulWidget {
  const RegisterScreen({super.key});

  @override
  ConsumerState<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends ConsumerState<RegisterScreen> {
  final _form = GlobalKey<FormState>();
  final _name = TextEditingController();
  final _email = TextEditingController();
  final _password = TextEditingController();
  final _confirm = TextEditingController();
  bool _busy = false;
  String? _error;
  Map<String, String> _fieldErrors = const {};

  @override
  void dispose() {
    for (final c in [_name, _email, _password, _confirm]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _submit() async {
    final t = AppLocalizations.of(context);
    final consent = ref.read(consentProvider);
    if (consent == null) {
      context.go(Routes.consent);
      return;
    }
    setState(() {
      _error = null;
      _fieldErrors = const {};
    });
    if (!_form.currentState!.validate()) return;
    setState(() => _busy = true);
    try {
      await ref
          .read(authControllerProvider.notifier)
          .register(
            fullName: _name.text.trim(),
            email: _email.text.trim(),
            password: _password.text,
            passwordConfirmation: _confirm.text,
            consentVersion: consent,
            preferredLanguage: ref.read(localeControllerProvider).code,
          );
      ref.read(consentProvider.notifier).reset();
      // The router redirects to profile creation once signed in.
    } on ApiException catch (e) {
      setState(() {
        _error = localizedError(t, e);
        _fieldErrors = e.code == 'EMAIL_TAKEN'
            ? {'email': t.errorEmailTaken}
            : e.fieldErrors;
      });
      if (e.code == 'CONSENT_OUTDATED' && mounted) context.go(Routes.consent);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = AppLocalizations.of(context);
    final v = Validators(t);
    return AppPage(
      showBack: true,
      child: Form(
        key: _form,
        child: AutofillGroup(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                t.registerTitle,
                style: Theme.of(context).textTheme.headlineMedium,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: AppSpacing.lg),
              ErrorBanner(_error),
              AppTextField(
                label: t.fullNameLabel,
                controller: _name,
                validator: v.required,
                textCapitalization: TextCapitalization.words,
                autofillHints: const [AutofillHints.name],
                textInputAction: TextInputAction.next,
                maxLength: 120,
              ),
              AppTextField(
                label: t.emailLabel,
                controller: _email,
                validator: v.email,
                errorText: _fieldErrors['email'],
                keyboardType: TextInputType.emailAddress,
                autofillHints: const [AutofillHints.email],
                textInputAction: TextInputAction.next,
              ),
              AppTextField(
                label: t.passwordLabel,
                controller: _password,
                validator: v.newPassword,
                errorText: _fieldErrors['password'],
                obscure: true,
                hint: t.passwordHint,
                autofillHints: const [AutofillHints.newPassword],
                textInputAction: TextInputAction.next,
              ),
              AppTextField(
                label: t.confirmPasswordLabel,
                controller: _confirm,
                validator: v.matches(() => _password.text),
                obscure: true,
                textInputAction: TextInputAction.done,
                onSubmitted: (_) => _submit(),
              ),
              const SizedBox(height: AppSpacing.sm),
              AppButton(
                label: t.createAccount,
                loading: _busy,
                onPressed: _submit,
              ),
              const SizedBox(height: AppSpacing.md),
              TextButton(
                onPressed: () => context.go(Routes.login),
                child: Text(t.alreadyHaveAccount),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
