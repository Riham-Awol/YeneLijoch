import 'package:little_ethiopia/features/stories/data/stories_repository.dart';
import 'package:little_ethiopia/features/stories/domain/story_models.dart';

const _img = StoryImage(
  url: 'http://x/cover.webp',
  variants: {480: 'http://x/480.webp'},
);
const newYearCard = StoryCard(
  id: 's1',
  slug: 'flowers-for-the-new-year',
  title: 'Flowers for the New Year',
  language: 'en',
  minAge: 3,
  maxAge: 8,
  isFeatured: true,
  isSample: true,
  cover: _img,
  slideCount: 5,
);
const coffeeCard = StoryCard(
  id: 's2',
  slug: 'grandmas-coffee-ceremony',
  title: "Grandma's Coffee Ceremony",
  language: 'en',
  minAge: 3,
  maxAge: 8,
  cover: _img,
  slideCount: 6,
);

StoryDetail newYearDetail({String lang = 'en'}) => StoryDetail(
  card: StoryCard(
    id: 's1',
    slug: 'flowers-for-the-new-year',
    title: lang == 'am' ? 'አበባ ለአዲሱ ዓመት' : 'Flowers for the New Year',
    language: lang,
    minAge: 3,
    maxAge: 8,
    isFeatured: true,
    isSample: true,
    cover: _img,
    slideCount: 5,
  ),
  availableLanguages: const ['en', 'am'],
  narrationLanguages: const ['en', 'am'],
  learningObjectives: const ['Name the Adey Abeba flower'],
  characters: const [StoryCharacterView(id: 'c1', name: 'Hana')],
  slides: [
    for (var i = 1; i <= 5; i++)
      StorySlideView(
        id: 'sl$i',
        position: i,
        text: lang == 'am' ? 'ገጽ $i' : 'Page $i text',
        narration: SlideNarrationView(
          url: 'http://x/$lang/$i.mp3',
          durationMs: 3000,
          timings: i == 1 && lang == 'en'
              ? const [
                  NarrationTiming(startMs: 0, endMs: 1000, start: 0, end: 4),
                  NarrationTiming(startMs: 1000, endMs: 2000, start: 5, end: 6),
                ]
              : null,
        ),
        illustration: StoryImage(url: 'http://x/$i.webp'),
        dialogue: i == 3
            ? const [DialogueLine(characterName: 'Hana', line: 'Abebayehosh!')]
            : const [],
        fact: i == 2
            ? const SlideFact(
                title: 'Writing Amharic',
                body: 'Amharic uses Fidel.',
                isSample: true,
              )
            : null,
      ),
  ],
);

class FakeStoriesRepository implements StoriesRepository {
  final saved = <String>[];
  final bookmarkCalls = <String>[];
  ReadingPosition? position;
  final savedBookmarks = <BookmarkItem>[];

  @override
  Future<StoryHome> home({required String lang, int? age}) async =>
      const StoryHome(
        featured: [newYearCard],
        newest: [newYearCard, coffeeCard],
        collections: [
          StoryCollection(
            type: 'category',
            id: 'cat',
            title: 'Festivals and celebrations',
            stories: [newYearCard],
          ),
        ],
      );

  @override
  Future<List<StoryCard>> search({
    required String lang,
    int? age,
    String? q,
    String? categoryId,
    String? communityId,
  }) async => [newYearCard, coffeeCard]
      .where((s) => s.title.toLowerCase().contains((q ?? '').toLowerCase()))
      .toList();

  @override
  Future<StoryDetail> story(String key, {required String lang}) async =>
      newYearDetail(lang: lang == 'am' ? 'am' : 'en');

  @override
  Future<List<ContinueItem>> continueReading(
    String childId, {
    required String lang,
  }) async =>
      position == null ? const [] : [ContinueItem(newYearCard, position!)];

  @override
  Future<ReadingPosition?> progress(String childId, String storyId) async =>
      position;

  @override
  Future<ReadingPosition> saveProgress(
    String childId,
    String storyId,
    String slideId, {
    bool completed = false,
  }) async {
    saved.add('$slideId${completed ? ':done' : ''}');
    final pos = int.parse(slideId.substring(2));
    position = ReadingPosition(
      slideId: slideId,
      slidePosition: pos,
      completed: completed,
    );
    return position!;
  }

  @override
  Future<List<BookmarkItem>> bookmarks(
    String childId, {
    required String lang,
  }) async => [...savedBookmarks];

  @override
  Future<void> bookmark(
    String childId,
    String storyId, {
    String? slideId,
  }) async {
    bookmarkCalls.add('add:${slideId ?? 'story'}');
    savedBookmarks
      ..clear()
      ..add(BookmarkItem(newYearCard, slideId));
  }

  @override
  Future<void> removeBookmark(String childId, String storyId) async {
    bookmarkCalls.add('remove');
    savedBookmarks.clear();
  }
}
