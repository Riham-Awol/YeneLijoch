import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';

/// Labelled text field. Password fields get a show/hide toggle.
class AppTextField extends StatefulWidget {
  const AppTextField({
    super.key,
    required this.label,
    this.controller,
    this.validator,
    this.keyboardType,
    this.textInputAction,
    this.autofillHints,
    this.obscure = false,
    this.hint,
    this.errorText,
    this.onSubmitted,
    this.textCapitalization = TextCapitalization.none,
    this.maxLength,
  });

  final String label;
  final TextEditingController? controller;
  final FormFieldValidator<String>? validator;
  final TextInputType? keyboardType;
  final TextInputAction? textInputAction;
  final Iterable<String>? autofillHints;
  final bool obscure;
  final String? hint;

  /// Error from the server for this field.
  final String? errorText;
  final ValueChanged<String>? onSubmitted;
  final TextCapitalization textCapitalization;
  final int? maxLength;

  @override
  State<AppTextField> createState() => _AppTextFieldState();
}

class _AppTextFieldState extends State<AppTextField> {
  late bool _hidden = widget.obscure;

  @override
  Widget build(BuildContext context) {
    final t = AppLocalizations.of(context);
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: TextFormField(
        controller: widget.controller,
        validator: widget.validator,
        keyboardType: widget.keyboardType,
        textInputAction: widget.textInputAction,
        autofillHints: widget.autofillHints,
        obscureText: _hidden,
        enableSuggestions: !widget.obscure,
        autocorrect: !widget.obscure,
        textCapitalization: widget.textCapitalization,
        maxLength: widget.maxLength,
        onFieldSubmitted: widget.onSubmitted,
        autovalidateMode: AutovalidateMode.onUserInteraction,
        style: Theme.of(context).textTheme.bodyLarge,
        decoration: InputDecoration(
          labelText: widget.label,
          helperText: widget.hint,
          helperMaxLines: 3,
          errorText: widget.errorText,
          errorMaxLines: 3,
          counterText: '',
          suffixIcon: widget.obscure
              ? IconButton(
                  tooltip: _hidden ? t.showPassword : t.hidePassword,
                  icon: Icon(_hidden ? Icons.visibility : Icons.visibility_off),
                  onPressed: () => setState(() => _hidden = !_hidden),
                )
              : null,
        ),
      ),
    );
  }
}
