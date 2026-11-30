import 'package:little_ethiopia/core/network/api_exception.dart';
import 'package:little_ethiopia/features/library/data/library_repository.dart';
import 'package:little_ethiopia/features/library/domain/library_models.dart';

const oromia = RegionRef(
  id: 'r1',
  slug: 'oromia',
  name: 'Oromia',
  locations: [PlaceRef(id: 'l1', name: 'Adama', kind: 'CITY')],
);
const sidamaRegion = RegionRef(id: 'r2', slug: 'sidama', name: 'Sidama');
const langCat = CategoryCard(
  id: 'c1',
  slug: 'language-and-greetings',
  name: 'Language and greetings',
  iconKey: 'language',
  colorHex: '#3A86FF',
  factCount: 2,
);
const festCat = CategoryCard(
  id: 'c2',
  slug: 'festivals-and-celebrations',
  name: 'Festivals and celebrations',
  iconKey: 'festival',
  colorHex: '#F2B705',
  factCount: 1,
);
const oromo = CommunityCard(
  id: 'm1',
  slug: 'oromo',
  name: 'Oromo',
  regions: [oromia],
  isPlaceholder: true,
  isSample: true,
);
const sidama = CommunityCard(
  id: 'm2',
  slug: 'sidama',
  name: 'Sidama',
  regions: [sidamaRegion],
  isPlaceholder: true,
  isSample: true,
);
const qubee = CulturalFactCard(
  id: 'f1',
  title: 'Writing Afaan Oromoo',
  body: 'Afaan Oromoo is written with Qubee.',
  isSample: true,
  category: langCat,
  communityName: 'Oromo',
  sources: [
    FactSource(
      title: 'Oromo language',
      url: 'https://www.britannica.com/topic/Oromo-language',
    ),
  ],
);

class FakeLibraryRepository implements LibraryRepository {
  final calls = <String>[];
  bool fail = false;

  void _check() {
    if (fail) {
      throw const ApiException(code: 'NETWORK_ERROR', message: 'offline');
    }
  }

  @override
  Future<ExploreData> explore({required String lang, int? age}) async {
    calls.add('explore:$lang:$age');
    _check();
    return const ExploreData(
      communities: [oromo, sidama],
      categories: [langCat, festCat],
      regions: [oromia, sidamaRegion],
    );
  }

  @override
  Future<List<CommunityCard>> communities({
    required String lang,
    String? q,
    String? regionId,
    String? categoryId,
  }) async {
    calls.add(
      'communities:$lang:${q ?? ''}:${regionId ?? ''}:${categoryId ?? ''}',
    );
    _check();
    var list = [oromo, sidama];
    if (regionId != null) {
      list = list.where((c) => c.regions.any((r) => r.id == regionId)).toList();
    }
    if (q != null) {
      list = list
          .where((c) => c.name.toLowerCase().contains(q.toLowerCase()))
          .toList();
    }
    return list;
  }

  @override
  Future<CommunityDetail> community(
    String slug, {
    required String lang,
    int? age,
  }) async {
    calls.add('community:$slug:$lang');
    _check();
    return const CommunityDetail(
      card: oromo,
      overview: 'This profile is being prepared with community members and cultural reviewers.',
      regions: [oromia],
      categories: [langCat],
      facts: [qubee],
      related: [sidama],
    );
  }

  @override
  Future<List<CategoryCard>> categories({
    required String lang,
    int? age,
  }) async => [langCat, festCat];

  @override
  Future<CategoryDetail> category(
    String slug, {
    required String lang,
    int? age,
    String? communityId,
  }) async {
    calls.add('category:$slug:${communityId ?? ''}');
    return const CategoryDetail(
      category: langCat,
      facts: [qubee],
      communities: [oromo],
    );
  }

  @override
  Future<SearchResults> search(
    String q, {
    required String lang,
    int? age,
  }) async {
    calls.add('search:$q:$lang');
    if (q == 'zzz') {
      return const SearchResults(communities: [], facts: [], categories: []);
    }
    return const SearchResults(
      communities: [oromo],
      facts: [qubee],
      categories: [],
    );
  }
}
