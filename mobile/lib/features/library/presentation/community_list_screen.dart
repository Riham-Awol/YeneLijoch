import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../l10n/app_localizations.dart';
import '../application/library_providers.dart';
import 'widgets/library_widgets.dart';

/// All communities, filterable by region and topic, with search.
class CommunityListScreen extends ConsumerStatefulWidget {
  const CommunityListScreen({super.key, this.regionId, this.categoryId});
  final String? regionId;
  final String? categoryId;

  @override
  ConsumerState<CommunityListScreen> createState() =>
      _CommunityListScreenState();
}

class _CommunityListScreenState extends ConsumerState<CommunityListScreen> {
  late String? _region = widget.regionId;
  late String? _category = widget.categoryId;
  String _q = '';

  @override
  Widget build(BuildContext context) {
    final t = AppLocalizations.of(context);
    final explore = ref.watch(exploreProvider).value;
    final filter = CommunityFilter(
      q: _q.isEmpty ? null : _q,
      regionId: _region,
      categoryId: _category,
    );
    final list = ref.watch(communityListProvider(filter));

    return Scaffold(
      appBar: AppBar(title: Text(t.communitiesTitle)),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(
          AppSpacing.lg,
          0,
          AppSpacing.lg,
          AppSpacing.xl,
        ),
        children: [
          TextField(
            key: const ValueKey('community-search'),
            textInputAction: TextInputAction.search,
            decoration: InputDecoration(
              hintText: t.searchHint,
              prefixIcon: const Icon(Icons.search_rounded),
            ),
            onSubmitted: (v) => setState(() => _q = v.trim()),
          ),
          const SizedBox(height: AppSpacing.md),
          if (explore != null) ...[
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                ChoiceChip(
                  label: Text(t.allRegions),
                  selected: _region == null,
                  onSelected: (_) => setState(() => _region = null),
                ),
                for (final r in explore.regions)
                  ChoiceChip(
                    key: ValueKey('region-${r.slug}'),
                    label: Text(r.name),
                    selected: _region == r.id,
                    onSelected: (_) =>
                        setState(() => _region = _region == r.id ? null : r.id),
                  ),
              ],
            ),
            const SizedBox(height: AppSpacing.sm),
            DropdownButtonFormField<String?>(
              key: const ValueKey('category-filter'),
              initialValue: _category,
              isExpanded: true,
              decoration: InputDecoration(labelText: t.categoriesTitle),
              items: [
                DropdownMenuItem(value: null, child: Text(t.viewAll)),
                for (final c in explore.categories)
                  DropdownMenuItem(
                    value: c.id,
                    child: Text(c.name, overflow: TextOverflow.ellipsis),
                  ),
              ],
              onChanged: (v) => setState(() => _category = v),
            ),
            const SizedBox(height: AppSpacing.md),
          ],
          AsyncBody(
            value: list,
            onRetry: () => ref.invalidate(communityListProvider(filter)),
            builder: (items) => items.isEmpty
                ? Padding(
                    padding: const EdgeInsets.all(32),
                    child: Text(
                      t.noResults,
                      textAlign: TextAlign.center,
                      style: const TextStyle(
                        color: AppColors.inkMuted,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  )
                : Column(
                    children: [
                      for (final c in items)
                        Padding(
                          padding: const EdgeInsets.only(bottom: 10),
                          child: CommunityTile(community: c),
                        ),
                    ],
                  ),
          ),
        ],
      ),
    );
  }
}
