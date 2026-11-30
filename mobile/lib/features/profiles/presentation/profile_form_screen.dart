import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../app/routes.dart';
import '../../../core/l10n/app_locales.dart';
import '../../../core/l10n/error_messages.dart';
import '../../../core/l10n/locale_controller.dart';
import '../../../core/l10n/validators.dart';
import '../../../core/network/api_exception.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/widgets/app_button.dart';
import '../../../core/widgets/app_page.dart';
import '../../../core/widgets/app_text_field.dart';
import '../../../core/widgets/error_banner.dart';
import '../../../l10n/app_localizations.dart';
import '../application/profiles_controller.dart';
import '../domain/child_profile.dart';
import 'widgets/avatar_circle.dart';

const kMinChildAge = 2;
const kMaxChildAge = 12;

/// Create a child profile, or edit one when [existing] is given.
class ProfileFormScreen extends ConsumerStatefulWidget {
  const ProfileFormScreen({super.key, this.existing});
  final ChildProfile? existing;

  @override
  ConsumerState<ProfileFormScreen> createState() => _ProfileFormScreenState();
}

class _ProfileFormScreenState extends ConsumerState<ProfileFormScreen> {
  final _form = GlobalKey<FormState>();
  late final _nickname = TextEditingController(
    text: widget.existing?.nickname ?? '',
  );
  late String _avatar = widget.existing?.avatarKey ?? 'lion';
  late int _age = widget.existing?.age ?? 5;
  DateTime? _dob;
  bool _useDob = false;
  late String _language =
      widget.existing?.preferredLanguage ??
      ref.read(localeControllerProvider).code;
  late NarrationMode _narration =
      widget.existing?.narrationMode ?? NarrationMode.auto;
  bool _busy = false;
  String? _error;
  Map<String, String> _fieldErrors = const {};

  bool get _editing => widget.existing != null;

  @override
  void dispose() {
    _nickname.dispose();
    super.dispose();
  }

  Future<void> _pickAvatar() async {
    final key = await context.push<String>(Routes.avatarPicker, extra: _avatar);
    if (key != null) setState(() => _avatar = key);
  }

  Future<void> _pickDob() async {
    final now = DateTime.now();
    final picked = await showDatePicker(
      context: context,
      initialDate: _dob ?? DateTime(now.year - 6, now.month, now.day),
      firstDate: DateTime(now.year - kMaxChildAge - 1, now.month, now.day + 1),
      lastDate: DateTime(now.year - kMinChildAge, now.month, now.day),
    );
    if (picked != null) setState(() => _dob = picked);
  }

  Future<void> _save() async {
    final t = AppLocalizations.of(context);
    setState(() {
      _error = null;
      _fieldErrors = const {};
    });
    if (!_form.currentState!.validate()) return;
    if (_useDob && _dob == null) {
      setState(() => _fieldErrors = {'dateOfBirth': t.errorRequired});
      return;
    }
    final input = ChildProfileInput(
      nickname: _nickname.text,
      avatarKey: _avatar,
      preferredLanguage: _language,
      narrationMode: _narration,
      age: _useDob ? null : _age,
      dateOfBirth: _useDob ? _dob : null,
    );
    setState(() => _busy = true);
    try {
      final ctrl = ref.read(profilesControllerProvider.notifier);
      if (_editing) {
        await ctrl.updateProfile(widget.existing!.id, input);
      } else {
        await ctrl.create(input);
      }
      if (mounted) context.pop();
    } on ApiException catch (e) {
      setState(() {
        _error = localizedError(t, e);
        _fieldErrors = e.fieldErrors;
      });
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _delete() async {
    final t = AppLocalizations.of(context);
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(t.deleteConfirmTitle(widget.existing!.nickname)),
        content: Text(t.deleteConfirmBody),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: Text(t.cancel),
          ),
          TextButton(
            style: TextButton.styleFrom(foregroundColor: AppColors.error),
            onPressed: () => Navigator.pop(ctx, true),
            child: Text(t.delete),
          ),
        ],
      ),
    );
    if (ok != true) return;
    setState(() => _busy = true);
    try {
      await ref
          .read(profilesControllerProvider.notifier)
          .delete(widget.existing!.id);
      if (mounted) context.pop();
    } on ApiException catch (e) {
      setState(() => _error = localizedError(t, e));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  String _languageName(AppLocalizations t, AppLanguage l) => switch (l) {
    AppLanguage.en => t.languageEnglish,
    AppLanguage.am => t.languageAmharic,
    AppLanguage.om => t.languageOromo,
  };

  @override
  Widget build(BuildContext context) {
    final t = AppLocalizations.of(context);
    final text = Theme.of(context).textTheme;
    return AppPage(
      title: _editing ? t.editProfileTitle : t.newProfileTitle,
      child: Form(
        key: _form,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Center(
              child: Semantics(
                button: true,
                label: t.chooseAvatar,
                child: InkWell(
                  key: const ValueKey('choose-avatar'),
                  customBorder: const CircleBorder(),
                  onTap: _pickAvatar,
                  child: Stack(
                    children: [
                      AvatarCircle(avatarKey: _avatar, size: 120),
                      const Positioned(
                        right: 0,
                        bottom: 0,
                        child: CircleAvatar(
                          radius: 20,
                          backgroundColor: AppColors.brand,
                          child: Icon(
                            Icons.edit,
                            color: Colors.white,
                            size: 20,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
            TextButton(onPressed: _pickAvatar, child: Text(t.chooseAvatar)),
            const SizedBox(height: AppSpacing.md),
            ErrorBanner(_error),
            AppTextField(
              label: t.nicknameLabel,
              controller: _nickname,
              hint: t.nicknameHint,
              validator: Validators(t).required,
              errorText: _fieldErrors['nickname'],
              textCapitalization: TextCapitalization.words,
              maxLength: 30,
            ),

            // Age or date of birth
            if (!_useDob) ...[
              Text(t.ageLabel, style: text.titleSmall),
              const SizedBox(height: AppSpacing.sm),
              Row(
                children: [
                  _RoundIconButton(
                    icon: Icons.remove,
                    label: '−',
                    onPressed: _age > kMinChildAge
                        ? () => setState(() => _age--)
                        : null,
                  ),
                  Expanded(
                    child: Text(
                      t.ageYears(_age),
                      key: const ValueKey('age-value'),
                      style: text.headlineSmall,
                      textAlign: TextAlign.center,
                    ),
                  ),
                  _RoundIconButton(
                    icon: Icons.add,
                    label: '+',
                    onPressed: _age < kMaxChildAge
                        ? () => setState(() => _age++)
                        : null,
                  ),
                ],
              ),
            ] else ...[
              Text(t.birthDateLabel, style: text.titleSmall),
              const SizedBox(height: AppSpacing.sm),
              AppButton(
                variant: AppButtonVariant.secondary,
                icon: Icons.calendar_month,
                label: _dob == null
                    ? t.pickDate
                    : MaterialLocalizations.of(context).formatMediumDate(_dob!),
                onPressed: _pickDob,
              ),
              if (_fieldErrors['dateOfBirth'] != null)
                Padding(
                  padding: const EdgeInsets.only(top: 6),
                  child: Text(
                    _fieldErrors['dateOfBirth']!,
                    style: const TextStyle(color: AppColors.error),
                  ),
                ),
            ],
            TextButton(
              onPressed: () => setState(() => _useDob = !_useDob),
              child: Text(_useDob ? t.useAge : t.useBirthDate),
            ),
            const SizedBox(height: AppSpacing.md),

            Text(t.storyLanguageLabel, style: text.titleSmall),
            const SizedBox(height: AppSpacing.sm),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final l in AppLanguage.values)
                  ChoiceChip(
                    label: Text(_languageName(t, l)),
                    selected: _language == l.code,
                    showCheckmark: false,
                    selectedColor: AppColors.brand,
                    labelStyle: TextStyle(
                      color: _language == l.code ? Colors.white : AppColors.ink,
                      fontWeight: FontWeight.w800,
                    ),
                    onSelected: (_) => setState(() => _language = l.code),
                  ),
              ],
            ),
            const SizedBox(height: AppSpacing.lg),

            Text(t.narrationLabel, style: text.titleSmall),
            RadioGroup<NarrationMode>(
              groupValue: _narration,
              onChanged: (m) => setState(() => _narration = m ?? _narration),
              child: Column(
                children: [
                  for (final (mode, label) in [
                    (NarrationMode.auto, t.narrationAuto),
                    (NarrationMode.onTap, t.narrationOnTap),
                    (NarrationMode.off, t.narrationOff),
                  ])
                    RadioListTile<NarrationMode>(
                      value: mode,
                      title: Text(label),
                      contentPadding: EdgeInsets.zero,
                    ),
                ],
              ),
            ),
            const SizedBox(height: AppSpacing.lg),
            AppButton(
              label: t.saveProfile,
              icon: Icons.check,
              loading: _busy,
              onPressed: _save,
            ),
            if (_editing) ...[
              const SizedBox(height: AppSpacing.md),
              TextButton.icon(
                style: TextButton.styleFrom(foregroundColor: AppColors.error),
                onPressed: _busy ? null : _delete,
                icon: const Icon(Icons.delete_outline),
                label: Text(t.deleteProfile),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _RoundIconButton extends StatelessWidget {
  const _RoundIconButton({
    required this.icon,
    required this.label,
    required this.onPressed,
  });
  final IconData icon;
  final String label;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) => SizedBox.square(
    dimension: AppSpacing.minTouchTarget,
    child: IconButton.filledTonal(
      onPressed: onPressed,
      icon: Icon(icon, size: 28),
      tooltip: label,
    ),
  );
}
