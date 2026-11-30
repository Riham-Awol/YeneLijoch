/// Child-facing cultural library models (read-only, already localized by the API).
class RegionRef {
  const RegionRef({
    required this.id,
    required this.slug,
    required this.name,
    this.locations = const [],
  });
  factory RegionRef.fromJson(Map<String, dynamic> j) => RegionRef(
    id: j['id'] as String,
    slug: j['slug'] as String,
    name: (j['name'] ?? j['slug']) as String,
    locations: [
      for (final l in (j['locations'] as List? ?? const []))
        PlaceRef.fromJson(l as Map<String, dynamic>),
    ],
  );
  final String id;
  final String slug;
  final String name;
  final List<PlaceRef> locations;
}

class PlaceRef {
  const PlaceRef({required this.id, required this.name, required this.kind});
  factory PlaceRef.fromJson(Map<String, dynamic> j) => PlaceRef(
    id: j['id'] as String,
    name: (j['name'] ?? j['slug']) as String,
    kind: j['kind'] as String,
  );
  final String id;
  final String name;
  final String kind;
}

class CommunityCard {
  const CommunityCard({
    required this.id,
    required this.slug,
    required this.name,
    this.alternativeNames,
    this.summary,
    this.isFallback = false,
    this.isPlaceholder = false,
    this.isSample = false,
    this.regions = const [],
  });

  factory CommunityCard.fromJson(Map<String, dynamic> j) => CommunityCard(
    id: j['id'] as String,
    slug: j['slug'] as String,
    name: (j['name'] ?? j['slug']) as String,
    alternativeNames: j['alternativeNames'] as String?,
    summary: j['summary'] as String?,
    isFallback: j['isFallback'] == true,
    isPlaceholder: j['isPlaceholder'] == true,
    isSample: j['isSample'] == true,
    regions: [
      for (final r in (j['regions'] as List? ?? const []))
        RegionRef.fromJson(r as Map<String, dynamic>),
    ],
  );

  final String id;
  final String slug;
  final String name;
  final String? alternativeNames;
  final String? summary;
  final bool isFallback;
  final bool isPlaceholder;
  final bool isSample;
  final List<RegionRef> regions;
}

class CategoryCard {
  const CategoryCard({
    required this.id,
    required this.slug,
    required this.name,
    this.description,
    required this.iconKey,
    required this.colorHex,
    this.factCount = 0,
    this.communityCount = 0,
  });

  factory CategoryCard.fromJson(Map<String, dynamic> j) => CategoryCard(
    id: j['id'] as String,
    slug: j['slug'] as String,
    name: (j['name'] ?? j['slug']) as String,
    description: j['description'] as String?,
    iconKey: (j['iconKey'] ?? 'introduction') as String,
    colorHex: (j['colorHex'] ?? '#1F8A5B') as String,
    factCount: (j['factCount'] as num?)?.toInt() ?? 0,
    communityCount: (j['communityCount'] as num?)?.toInt() ?? 0,
  );

  final String id;
  final String slug;
  final String name;
  final String? description;
  final String iconKey;
  final String colorHex;
  final int factCount;
  final int communityCount;
}

class FactSource {
  const FactSource({required this.title, this.url, this.citation});
  final String title;
  final String? url;
  final String? citation;
}

class CulturalFactCard {
  const CulturalFactCard({
    required this.id,
    required this.title,
    required this.body,
    this.isFallback = false,
    this.isSample = false,
    this.category,
    this.communityName,
    this.communitySlug,
    this.sources = const [],
  });

  factory CulturalFactCard.fromJson(Map<String, dynamic> j) {
    final cat = j['category'] as Map<String, dynamic>?;
    final com = j['community'] as Map<String, dynamic>?;
    return CulturalFactCard(
      id: j['id'] as String,
      title: (j['title'] ?? '') as String,
      body: (j['body'] ?? '') as String,
      isFallback: j['isFallback'] == true,
      isSample: j['isSample'] == true,
      category: cat == null ? null : CategoryCard.fromJson(cat),
      communityName: com?['name'] as String?,
      communitySlug: com?['slug'] as String?,
      sources: [
        for (final s in (j['sources'] as List? ?? const []))
          FactSource(
            title: (s as Map)['title'] as String,
            url: s['url'] as String?,
            citation: s['citation'] as String?,
          ),
      ],
    );
  }

  final String id;
  final String title;
  final String body;
  final bool isFallback;
  final bool isSample;
  final CategoryCard? category;
  final String? communityName;
  final String? communitySlug;
  final List<FactSource> sources;
}

class ExploreData {
  const ExploreData({
    required this.communities,
    required this.categories,
    required this.regions,
  });
  final List<CommunityCard> communities;
  final List<CategoryCard> categories;
  final List<RegionRef> regions;
}

class CommunityDetail {
  const CommunityDetail({
    required this.card,
    this.overview,
    this.greeting,
    required this.regions,
    required this.categories,
    required this.facts,
    required this.related,
  });
  final CommunityCard card;
  final String? overview;
  final String? greeting;
  final List<RegionRef> regions;
  final List<CategoryCard> categories;
  final List<CulturalFactCard> facts;
  final List<CommunityCard> related;
}

class CategoryDetail {
  const CategoryDetail({
    required this.category,
    required this.facts,
    required this.communities,
  });
  final CategoryCard category;
  final List<CulturalFactCard> facts;
  final List<CommunityCard> communities;
}

class SearchResults {
  const SearchResults({
    required this.communities,
    required this.facts,
    required this.categories,
  });
  final List<CommunityCard> communities;
  final List<CulturalFactCard> facts;
  final List<CategoryCard> categories;
  bool get isEmpty =>
      communities.isEmpty && facts.isEmpty && categories.isEmpty;
}
