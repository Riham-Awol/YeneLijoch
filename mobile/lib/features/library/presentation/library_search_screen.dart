import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../app/routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../l10n/app_localizations.dart';
import '../application/library_providers.dart';
import 'explore_screen.dart';
import 'widgets/library_widgets.dart';

class LibrarySearchScreen extends ConsumerWidget {
  const LibrarySearchScreen({super.key, required this.query});
  final String query;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final t = AppLocalizations.of(context);
    final results = ref.watch(librarySearchProvider(query));
    return Scaffold(
      appBar: AppBar(title: Text(t.searchTitle)),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(
          AppSpacing.lg,
          0,
          AppSpacing.lg,
          AppSpacing.xl,
        ),
        children: [
          LibrarySearchField(
            initial: query,
            onSubmitted: (q) => context.pushReplacement(
              '${Routes.librarySearch}?q=${Uri.encodeQueryComponent(q)}',
            ),
          ),
          AsyncBody(
            value: results,
            onRetry: () => ref.invalidate(librarySearchProvider(query)),
            builder: (r) => r.isEmpty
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
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      if (r.communities.isNotEmpty) ...[
                        SectionTitle(t.communitiesTitle),
                        for (final c in r.communities)
                          Padding(
                            padding: const EdgeInsets.only(bottom: 10),
                            child: CommunityTile(community: c),
                          ),
                      ],
                      if (r.categories.isNotEmpty) ...[
                        SectionTitle(t.categoriesTitle),
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: [
                            for (final c in r.categories)
                              SizedBox(
                                width: 160,
                                child: CategoryTile(
                                  category: c,
                                  showCount: false,
                                ),
                              ),
                          ],
                        ),
                      ],
                      if (r.facts.isNotEmpty) ...[
                        SectionTitle(t.factsTitle),
                        for (final f in r.facts) FactCardView(fact: f),
                      ],
                    ],
                  ),
          ),
        ],
      ),
    );
  }
}
