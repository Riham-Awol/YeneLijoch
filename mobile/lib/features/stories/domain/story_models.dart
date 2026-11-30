/// Responsive image: the app picks the smallest variant that is sharp on this screen.
class StoryImage {
  const StoryImage({
    required this.url,
    this.width,
    this.height,
    this.variants = const {},
  });
  factory StoryImage.fromJson(Map<String, dynamic> j) => StoryImage(
    url: j['url'] as String,
    width: (j['width'] as num?)?.toInt(),
    height: (j['height'] as num?)?.toInt(),
    variants: {
      for (final e in ((j['variants'] as Map?) ?? const {}).entries)
        int.parse(e.key.toString()): e.value as String,
    },
  );
  final String url;
  final int? width;
  final int? height;
  final Map<int, String> variants;

  String urlFor(double physicalWidth) {
    if (variants.isEmpty) return url;
    final sizes = variants.keys.toList()..sort();
    for (final s in sizes) {
      if (s >= physicalWidth) return variants[s]!;
    }
    return variants[sizes.last]!;
  }

  static StoryImage? maybe(Object? j) =>
      j == null ? null : StoryImage.fromJson(j as Map<String, dynamic>);
}

class TagRef {
  const TagRef({
    required this.id,
    required this.slug,
    required this.name,
    this.colorHex,
  });
  factory TagRef.fromJson(Map<String, dynamic> j) => TagRef(
    id: j['id'] as String,
    slug: j['slug'] as String,
    name: (j['name'] ?? j['slug']) as String,
    colorHex: j['colorHex'] as String?,
  );
  final String id;
  final String slug;
  final String name;
  final String? colorHex;
}

class StoryCard {
  const StoryCard({
    required this.id,
    required this.slug,
    required this.title,
    this.description,
    required this.language,
    this.isFallback = false,
    required this.minAge,
    required this.maxAge,
    this.isFeatured = false,
    this.isSample = false,
    this.cover,
    this.slideCount = 0,
    this.communities = const [],
    this.categories = const [],
  });

  factory StoryCard.fromJson(Map<String, dynamic> j) => StoryCard(
    id: j['id'] as String,
    slug: j['slug'] as String,
    title: (j['title'] ?? '') as String,
    description: j['description'] as String?,
    language: (j['language'] ?? 'en') as String,
    isFallback: j['isFallback'] == true,
    minAge: (j['minAge'] as num?)?.toInt() ?? 3,
    maxAge: (j['maxAge'] as num?)?.toInt() ?? 10,
    isFeatured: j['isFeatured'] == true,
    isSample: j['isSample'] == true,
    cover: StoryImage.maybe(j['cover']),
    slideCount: (j['slideCount'] as num?)?.toInt() ?? 0,
    communities: [
      for (final c in (j['communities'] as List? ?? const []))
        TagRef.fromJson(c as Map<String, dynamic>),
    ],
    categories: [
      for (final c in (j['categories'] as List? ?? const []))
        TagRef.fromJson(c as Map<String, dynamic>),
    ],
  );

  final String id;
  final String slug;
  final String title;
  final String? description;
  final String language;
  final bool isFallback;
  final int minAge;
  final int maxAge;
  final bool isFeatured;
  final bool isSample;
  final StoryImage? cover;
  final int slideCount;
  final List<TagRef> communities;
  final List<TagRef> categories;
}

class StoryCharacterView {
  const StoryCharacterView({
    required this.id,
    required this.name,
    this.description,
    this.isFictional = true,
    this.reference,
  });
  final String id;
  final String name;
  final String? description;
  final bool isFictional;
  final StoryImage? reference;
}

class DialogueLine {
  const DialogueLine({required this.characterName, required this.line});
  final String characterName;
  final String line;
}

class SlideFact {
  const SlideFact({
    required this.title,
    required this.body,
    this.isSample = false,
  });
  final String title;
  final String body;
  final bool isSample;
}

/// Read-along timing: characters [start, end) of the slide text are spoken between startMs and endMs.
class NarrationTiming {
  const NarrationTiming({
    required this.startMs,
    required this.endMs,
    required this.start,
    required this.end,
  });
  final int startMs;
  final int endMs;
  final int start;
  final int end;
}

class SlideNarrationView {
  const SlideNarrationView({required this.url, this.durationMs, this.timings});
  final String url;
  final int? durationMs;

  /// Null when the track has no timing data: then text is never highlighted.
  final List<NarrationTiming>? timings;

  static SlideNarrationView? maybe(Object? raw) {
    if (raw == null) return null;
    final j = raw as Map<String, dynamic>;
    final t = j['timings'] as List?;
    return SlideNarrationView(
      url: j['url'] as String,
      durationMs: (j['durationMs'] as num?)?.toInt(),
      timings: t == null
          ? null
          : [
              for (final x in t)
                NarrationTiming(
                  startMs: ((x as Map)['startMs'] as num).toInt(),
                  endMs: (x['endMs'] as num).toInt(),
                  start: (x['start'] as num).toInt(),
                  end: (x['end'] as num).toInt(),
                ),
            ],
    );
  }
}

class StorySlideView {
  const StorySlideView({
    required this.id,
    required this.position,
    required this.text,
    this.illustration,
    this.dialogue = const [],
    this.fact,
    this.narration,
  });
  final String id;
  final int position;
  final String text;
  final StoryImage? illustration;
  final List<DialogueLine> dialogue;
  final SlideFact? fact;
  final SlideNarrationView? narration;
}

class StoryDetail {
  const StoryDetail({
    required this.card,
    this.learningObjectives = const [],
    this.characters = const [],
    this.slides = const [],
    this.availableLanguages = const [],
    this.narrationLanguages = const [],
    this.isFullyMultilingual = false,
  });

  factory StoryDetail.fromJson(Map<String, dynamic> j) => StoryDetail(
    card: StoryCard.fromJson(j),
    learningObjectives: [
      for (final o in (j['learningObjectives'] as List? ?? const []))
        o as String,
    ],
    characters: [
      for (final c in (j['characters'] as List? ?? const []))
        StoryCharacterView(
          id: (c as Map)['id'] as String,
          name: (c['name'] ?? '') as String,
          description: c['description'] as String?,
          isFictional: c['isFictional'] != false,
          reference: StoryImage.maybe(c['reference']),
        ),
    ],
    slides: [
      for (final s in (j['slides'] as List? ?? const []))
        StorySlideView(
          id: (s as Map)['id'] as String,
          position: (s['position'] as num).toInt(),
          text: (s['text'] ?? '') as String,
          illustration: StoryImage.maybe(s['illustration']),
          dialogue: [
            for (final d in (s['dialogue'] as List? ?? const []))
              DialogueLine(
                characterName: ((d as Map)['characterName'] ?? '') as String,
                line: (d['line'] ?? '') as String,
              ),
          ],
          fact: s['fact'] == null
              ? null
              : SlideFact(
                  title: (s['fact']['title'] ?? '') as String,
                  body: (s['fact']['body'] ?? '') as String,
                  isSample: s['fact']['isSample'] == true,
                ),
          narration: SlideNarrationView.maybe(s['narration']),
        ),
    ],
    availableLanguages: [
      for (final l in (j['availableLanguages'] as List? ?? const []))
        l as String,
    ],
    narrationLanguages: [
      for (final l in (j['narrationLanguages'] as List? ?? const []))
        l as String,
    ],
    isFullyMultilingual: j['isFullyMultilingual'] == true,
  );

  final StoryCard card;
  final List<String> learningObjectives;
  final List<StoryCharacterView> characters;
  final List<StorySlideView> slides;
  final List<String> availableLanguages;
  final List<String> narrationLanguages;
  final bool isFullyMultilingual;
}

class ReadingPosition {
  const ReadingPosition({
    required this.slideId,
    required this.slidePosition,
    this.completed = false,
  });
  factory ReadingPosition.fromJson(Map<String, dynamic> j) => ReadingPosition(
    slideId: j['slideId'] as String?,
    slidePosition: (j['slidePosition'] as num?)?.toInt() ?? 1,
    completed: j['completed'] == true,
  );
  final String? slideId;
  final int slidePosition;
  final bool completed;
}

class ContinueItem {
  const ContinueItem(this.story, this.position);
  final StoryCard story;
  final ReadingPosition position;
}

class BookmarkItem {
  const BookmarkItem(this.story, this.slideId);
  final StoryCard story;
  final String? slideId;
}

class StoryCollection {
  const StoryCollection({
    required this.type,
    required this.id,
    required this.title,
    this.colorHex,
    required this.stories,
  });
  final String type;
  final String id;
  final String title;
  final String? colorHex;
  final List<StoryCard> stories;
}

class StoryHome {
  const StoryHome({
    required this.featured,
    required this.newest,
    required this.collections,
  });
  final List<StoryCard> featured;
  final List<StoryCard> newest;
  final List<StoryCollection> collections;
}
