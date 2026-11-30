import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/theme/app_colors.dart';
import '../../../l10n/app_localizations.dart';
import '../../system/data/health_repository.dart';

/// Shows whether the app can reach the API, with a retry button when offline.
class ApiStatusChip extends ConsumerWidget {
  const ApiStatusChip({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final t = AppLocalizations.of(context);
    final health = ref.watch(apiHealthProvider);
    return health.when(
      loading: () => _pill(Icons.sync, t.serverChecking, AppColors.inkMuted),
      data: (h) => h.ok
          ? _pill(Icons.check_circle, t.serverConnected, AppColors.success)
          : _offline(context, ref, t),
      error: (_, _) => _offline(context, ref, t),
    );
  }

  Widget _offline(BuildContext context, WidgetRef ref, AppLocalizations t) =>
      Column(
        children: [
          _pill(Icons.cloud_off, t.serverOffline, AppColors.berbere),
          TextButton.icon(
            onPressed: () => ref.invalidate(apiHealthProvider),
            icon: const Icon(Icons.refresh),
            label: Text(t.tryAgain),
          ),
        ],
      );

  Widget _pill(IconData icon, String text, Color color) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
    decoration: BoxDecoration(
      color: color.withValues(alpha: 0.1),
      borderRadius: BorderRadius.circular(99),
    ),
    child: Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(icon, size: 18, color: color),
        const SizedBox(width: 8),
        Flexible(
          child: Text(
            text,
            style: TextStyle(color: color, fontWeight: FontWeight.w700),
          ),
        ),
      ],
    ),
  );
}
