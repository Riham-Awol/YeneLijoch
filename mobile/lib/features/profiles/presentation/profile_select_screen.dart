import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../app/routes.dart';
import '../../../core/l10n/error_messages.dart';
import '../../../core/network/api_exception.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/widgets/app_button.dart';
import '../../../core/widgets/error_banner.dart';
import '../../../core/widgets/language_picker.dart';
import '../../../core/widgets/tibeb_ribbon.dart';
import '../../../l10n/app_localizations.dart';
import '../../auth/application/auth_controller.dart';
import '../application/profiles_controller.dart';
import '../domain/child_profile.dart';
import 'widgets/avatar_circle.dart';

/// "Who's reading today?" — pick a child, add one, or edit profiles (parent mode).
class ProfileSelectScreen extends ConsumerStatefulWidget {
  const ProfileSelectScreen({super.key});

  @override
  ConsumerState<ProfileSelectScreen> createState() =>
      _ProfileSelectScreenState();
}

class _ProfileSelectScreenState extends ConsumerState<ProfileSelectScreen> {
  bool _editing = false;
  String? _error;
  String? _activating;

  Future<void> _choose(ChildProfile child) async {
    if (_editing) {
      context.push(Routes.editProfile(child.id), extra: child);
      return;
    }
    final t = AppLocalizations.of(context);
    setState(() {
      _activating = child.id;
      _error = null;
    });
    try {
      await ref.read(activeChildProvider.notifier).activate(child.id);
      if (mounted) context.go(Routes.childHome);
    } on ApiException catch (e) {
      setState(() => _error = localizedError(t, e));
    } finally {
      if (mounted) setState(() => _activating = null);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = AppLocalizations.of(context);
    final profiles = ref.watch(profilesControllerProvider);
    final text = Theme.of(context).textTheme;

    return Scaffold(
      body: Column(
        children: [
          const TibebRibbon(),
          Expanded(
            child: SafeArea(
              top: false,
              child: RefreshIndicator(
                onRefresh: () => ref.refresh(profilesControllerProvider.future),
                child: ListView(
                  padding: const EdgeInsets.all(AppSpacing.lg),
                  children: [
                    Wrap(
                      alignment: WrapAlignment.spaceBetween,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        TextButton.icon(
                          key: const ValueKey('app-language'),
                          onPressed: () => showModalBottomSheet<void>(
                            context: context,
                            showDragHandle: true,
                            builder: (ctx) => SafeArea(
                              child: Padding(
                                padding: const EdgeInsets.fromLTRB(
                                  24,
                                  0,
                                  24,
                                  24,
                                ),
                                child: Column(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Text(
                                      t.appLanguage,
                                      style: Theme.of(ctx).textTheme.titleLarge,
                                    ),
                                    const SizedBox(height: 16),
                                    LanguagePicker(
                                      onChanged: (_) => Navigator.pop(ctx),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                          icon: const Icon(Icons.translate_rounded),
                          label: Text(t.appLanguage),
                        ),
                        TextButton.icon(
                          onPressed: () => ref
                              .read(authControllerProvider.notifier)
                              .logout(),
                          icon: const Icon(Icons.logout),
                          label: Text(t.signOut),
                        ),
                      ],
                    ),
                    const SizedBox(height: AppSpacing.md),
                    Text(
                      t.whoIsReading,
                      style: text.headlineLarge,
                      textAlign: TextAlign.center,
                    ),
                    const SizedBox(height: AppSpacing.lg),
                    ErrorBanner(_error),
                    profiles.when(
                      loading: () => const Center(
                        child: Padding(
                          padding: EdgeInsets.all(32),
                          child: CircularProgressIndicator(),
                        ),
                      ),
                      error: (e, _) => Column(
                        children: [
                          ErrorBanner(localizedError(t, e)),
                          AppButton(
                            label: t.tryAgain,
                            variant: AppButtonVariant.secondary,
                            onPressed: () =>
                                ref.invalidate(profilesControllerProvider),
                          ),
                        ],
                      ),
                      data: (list) => Column(
                        children: [
                          if (list.isEmpty)
                            Padding(
                              padding: const EdgeInsets.only(
                                bottom: AppSpacing.lg,
                              ),
                              child: Text(
                                t.noProfilesYet,
                                style: text.titleMedium?.copyWith(
                                  color: AppColors.inkMuted,
                                ),
                                textAlign: TextAlign.center,
                              ),
                            ),
                          Wrap(
                            alignment: WrapAlignment.center,
                            spacing: AppSpacing.lg,
                            runSpacing: AppSpacing.lg,
                            children: [
                              for (final c in list)
                                _ProfileTile(
                                  child: c,
                                  editing: _editing,
                                  busy: _activating == c.id,
                                  onTap: () => _choose(c),
                                ),
                              _AddTile(
                                label: t.addProfile,
                                onTap: () => context.push(Routes.newProfile),
                              ),
                            ],
                          ),
                          const SizedBox(height: AppSpacing.xl),
                          if (list.isNotEmpty)
                            AppButton(
                              variant: AppButtonVariant.secondary,
                              icon: _editing ? Icons.check : Icons.edit,
                              label: _editing ? t.done : t.manageProfiles,
                              onPressed: () =>
                                  setState(() => _editing = !_editing),
                            ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _ProfileTile extends StatelessWidget {
  const _ProfileTile({
    required this.child,
    required this.editing,
    required this.busy,
    required this.onTap,
  });
  final ChildProfile child;
  final bool editing;
  final bool busy;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final t = AppLocalizations.of(context);
    return Semantics(
      button: true,
      label: editing ? t.editProfileFor(child.nickname) : child.nickname,
      child: InkWell(
        key: ValueKey('profile-${child.id}'),
        borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
        onTap: busy ? null : onTap,
        child: SizedBox(
          width: 132,
          child: Column(
            children: [
              Stack(
                alignment: Alignment.center,
                children: [
                  AvatarCircle(avatarKey: child.avatarKey, size: 112),
                  if (busy) const CircularProgressIndicator(),
                  if (editing)
                    const Positioned(
                      right: 0,
                      top: 0,
                      child: CircleAvatar(
                        radius: 18,
                        backgroundColor: AppColors.sun,
                        child: Icon(Icons.edit, size: 18, color: AppColors.ink),
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 8),
              ExcludeSemantics(
                child: Text(
                  child.nickname,
                  style: Theme.of(context).textTheme.titleMedium,
                  textAlign: TextAlign.center,
                  maxLines: 2,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _AddTile extends StatelessWidget {
  const _AddTile({required this.label, required this.onTap});
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    label: label,
    child: InkWell(
      key: const ValueKey('add-profile'),
      borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
      onTap: onTap,
      child: SizedBox(
        width: 132,
        child: Column(
          children: [
            Container(
              width: 112,
              height: 112,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: Colors.white,
                border: Border.all(color: AppColors.line, width: 3),
              ),
              child: const Icon(Icons.add, size: 48, color: AppColors.brand),
            ),
            const SizedBox(height: 8),
            ExcludeSemantics(
              child: Text(
                label,
                style: Theme.of(context).textTheme.titleMedium,
                textAlign: TextAlign.center,
              ),
            ),
          ],
        ),
      ),
    ),
  );
}
