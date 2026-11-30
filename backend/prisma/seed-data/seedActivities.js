/*
 * Development sample activities built from the two sample stories (Phase 6).
 * Every question is answered by the sample story text itself, so nothing here is a new cultural claim.
 * Pictures are cropped from the prototype artwork (prisma/seed-data/activities/).
 * Amharic words and definitions were drafted by the development team: a Language Reviewer must check them.
 * No listening game or audio question is seeded: that needs real recordings of real instruments.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storeUpload } from '../../src/modules/media/media.service.js';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'activities');
const NOTE = 'Seeded sample: needs cultural and language review before release.';

/* [slug, picture, story, en word, en definition, am word, am transliteration, am definition, om?] */
export const SAMPLE_WORDS = [
  ['jebena', 'jebena', 'buna', 'Jebena', 'A round clay pot with a long neck. The coffee boils in it.', 'ጀበና', 'jebena', 'ቡና የሚፈላበት የሸክላ ዕቃ።'],
  ['sini', 'sini', 'buna', 'Sini', 'A small cup without a handle, for drinking coffee.', 'ስኒ', 'sini', 'ቡና የሚጠጣበት ትንሽ ዕቃ።'],
  ['rekebot', 'rekebot', 'buna', 'Rekebot', 'A small low table where the coffee cups are set out.', 'ረከቦት', 'rekebot', 'ስኒዎች የሚቀመጡበት ትንሽ ጠረጴዛ።'],
  ['fendisha', 'fendisha', 'buna', 'Fendisha', 'Popcorn. It is often shared at coffee time.', 'ፈንዲሻ', 'fendisha', 'የተፈነዳ በቆሎ።'],
  ['muqecha', 'muqecha', 'buna', 'Muqecha', 'A wooden mortar. Roasted coffee beans are pounded in it.', 'ሙቀጫ', 'muqecha', 'ቡና የሚወቀጥበት ዕቃ።'],
  ['etan', 'etan', 'buna', 'Etan', 'Incense. It is burned to make a sweet smell.', 'ዕጣን', "'etan", 'ሲጨስ ጥሩ መዓዛ ያለው።'],
  ['buna', 'buna', 'buna', 'Buna', 'Coffee. Grandma roasts the beans before making it.', 'ቡና', 'buna', 'ከቡና ፍሬ የሚዘጋጅ መጠጥ።', { word: 'Buna', definition: 'Dhugaatii firii bunaa irraa qophaa’u.' }],
  ['adey-abeba', 'adey-abeba', 'enkutatash', 'Adey Abeba', 'A bright yellow flower that covers the hills in September, at New Year.', 'አደይ አበባ', 'adey abeba', 'በመስከረም የሚያብብ ቢጫ አበባ።'],
  ['kiremt', 'kiremt', 'enkutatash', 'Kiremt', 'The big rainy season, before the New Year.', 'ክረምት', 'kiremt', 'ብዙ ዝናብ የሚዘንብበት ወቅት።'],
  ['gojo', 'gojo', 'enkutatash', 'Gojo', 'A round house with a grass roof.', 'ጎጆ', 'gojo', 'ክብ የሣር ክዳን ቤት።'],
];

const STORY_SLUGS = { buna: 'grandmas-coffee-ceremony', enkutatash: 'flowers-for-the-new-year' };

/* Questions: [type, en prompt, options, extra]. Options: [text|null, picture|null, correct?] */
const QUIZZES = [
  {
    slug: 'coffee-ceremony-quiz',
    story: 'buna',
    title: 'Coffee with Grandma',
    instructions: 'Listen and choose the right answer.',
    minAge: 3,
    maxAge: 8,
    questions: [
      { type: 'STORY_COMPREHENSION', prompt: 'Where does the coffee boil?', options: [['In the jebena', null, true], ['In a basket'], ['In a cup']] },
      { type: 'PICTURE_CHOICE', prompt: 'Which picture shows the jebena?', options: [[null, 'jebena', true], [null, 'fendisha'], [null, 'muqecha']] },
      { type: 'TRUE_FALSE', prompt: "In Grandma's home, coffee is served in three rounds.", answerTrue: true },
      { type: 'MULTIPLE_CHOICE', prompt: 'What do Hana and Dawit drink?', options: [['Warm milk tea', null, true], ['Coffee'], ['Orange juice']] },
      { type: 'STORY_COMPREHENSION', minAge: 6, prompt: 'What are the three rounds of coffee called?', options: [['Abol, tona and bereka', null, true], ['Kiremt, Pagume and Enkutatash'], ['Hana, Dawit and Grandma']] },
      {
        type: 'MATCHING',
        minAge: 6,
        prompt: 'Match each word with its picture.',
        pairs: [['Jebena', 'jebena'], ['Fendisha', 'fendisha'], ['Muqecha', 'muqecha']],
      },
    ],
  },
  {
    slug: 'new-year-quiz',
    story: 'enkutatash',
    title: 'Flowers for the New Year',
    instructions: 'Listen and choose the right answer.',
    minAge: 3,
    maxAge: 10,
    questions: [
      { type: 'PICTURE_CHOICE', prompt: 'Which picture shows the hills at New Year?', options: [[null, 'adey-abeba', true], [null, 'kiremt'], [null, 'jebena']] },
      { type: 'STORY_COMPREHENSION', prompt: 'What is the big rainy season called?', options: [['Kiremt', null, true], ['Pagume'], ['Abol']] },
      { type: 'TRUE_FALSE', prompt: 'The Ethiopian calendar has 13 months.', answerTrue: true },
      { type: 'STORY_COMPREHENSION', prompt: 'What does Hana sing when she brings flowers?', options: [['Abebayehosh!', null, true], ['Thump, thump!'], ['Selam!']] },
      { type: 'MULTIPLE_CHOICE', minAge: 6, prompt: 'How many days does the little month Pagume have?', options: [['5 or 6 days', null, true], ['30 days'], ['13 days']] },
      { type: 'MULTIPLE_CHOICE', minAge: 6, prompt: 'In which month do the Adey Abeba flowers cover the hills?', options: [['September', null, true], ['January'], ['May']] },
    ],
  },
];

const GAMES = [
  { slug: 'coffee-words-matching', type: 'CULTURAL_MATCHING', story: 'buna', title: 'Coffee words', instructions: 'Match each picture with its word.', minAge: 4, maxAge: 10, items: ['jebena', 'sini', 'rekebot', 'fendisha', 'muqecha', 'etan'].map((w) => ({ picture: w, word: w })) },
  { slug: 'picture-memory', type: 'MEMORY_CARDS', title: 'Picture memory', instructions: 'Turn over two cards. Can you find the pairs?', minAge: 3, maxAge: 10, items: ['jebena', 'sini', 'fendisha', 'muqecha', 'adey-abeba', 'gojo', 'buna', 'rekebot'].map((w) => ({ picture: w, word: w })) },
  {
    slug: 'coffee-or-new-year',
    type: 'PICTURE_SORTING',
    title: 'Coffee time or New Year?',
    instructions: 'Put each picture in the right basket.',
    minAge: 4,
    maxAge: 10,
    groups: [['coffee', 'Coffee time'], ['new-year', 'New Year']],
    items: [
      ...['jebena', 'rekebot', 'fendisha', 'muqecha', 'buna'].map((w) => ({ picture: w, word: w, group: 'coffee' })),
      { picture: 'adey-abeba', word: 'adey-abeba', group: 'new-year' },
      { slide: ['enkutatash', 3], group: 'new-year' },
      { slide: ['enkutatash', 4], group: 'new-year' },
      { slide: ['enkutatash', 5], group: 'new-year' },
    ],
  },
  { slug: 'coffee-story-puzzle', type: 'STORY_PUZZLE', story: 'buna', title: 'Coffee story puzzle', instructions: 'Put the pictures in the order of the story.', minAge: 3, maxAge: 10, items: [1, 2, 3, 4, 5, 6].map((n) => ({ slide: ['buna', n] })) },
  { slug: 'new-year-story-puzzle', type: 'STORY_PUZZLE', story: 'enkutatash', title: 'New Year story puzzle', instructions: 'Put the pictures in the order of the story.', minAge: 3, maxAge: 10, items: [1, 2, 3, 4, 5].map((n) => ({ slide: ['enkutatash', n] })) },
  { slug: 'colour-adey-abeba', type: 'COLORING', story: 'enkutatash', title: 'Colour the Adey Abeba', instructions: 'Choose a colour, then tap a shape to fill it.', minAge: 3, maxAge: 10, lineArt: 'coloring-adey-abeba.png', palette: ['#FFD54F', '#FBC02D', '#F57F17', '#66BB6A', '#2E7D32', '#81D4FA', '#8D6E63', '#E53935', '#FFFFFF'] },
];

export async function seedActivities(prisma, { withSamples }) {
  const status = withSamples ? 'PUBLISHED' : 'DRAFT';
  const langStatus = withSamples ? 'APPROVED' : 'DRAFT';
  const review = { status, reviewNotes: NOTE, isSample: true, publishedAt: withSamples ? new Date() : null };
  const stories = {};
  for (const [key, slug] of Object.entries(STORY_SLUGS)) {
    stories[key] = await prisma.story.findUnique({ where: { slug }, include: { slides: { orderBy: { position: 'asc' } } } });
  }
  const pictures = new Map();
  const picture = async (name) => {
    if (!pictures.has(name)) {
      const file = name.endsWith('.png') ? name : `${name}.webp`;
      const asset = await storeUpload({ buffer: await readFile(path.join(dir, file)), originalName: file, purpose: name.endsWith('.png') ? 'ACTIVITY' : 'VOCABULARY' });
      pictures.set(name, asset.id);
    }
    return pictures.get(name);
  };
  const word = (slug) => SAMPLE_WORDS.find((w) => w[0] === slug);
  const counts = { words: 0, quizzes: 0, games: 0 };

  for (const [slug, pic, storyKey, enWord, enDef, amWord, amLatin, amDef, om] of SAMPLE_WORDS) {
    if (await prisma.vocabularyWord.findUnique({ where: { slug } })) continue;
    await prisma.vocabularyWord.create({
      data: {
        slug,
        ...review,
        imageAssetId: await picture(pic),
        storyId: stories[storyKey]?.id ?? null,
        minAge: 3,
        maxAge: 10,
        translations: {
          create: [
            { language: 'en', word: enWord, definition: enDef, status: langStatus, reviewNotes: NOTE },
            { language: 'am', word: amWord, transliteration: amLatin, definition: amDef, status: langStatus, reviewNotes: NOTE },
            ...(om ? [{ language: 'om', word: om.word, definition: om.definition, status: 'DRAFT', reviewNotes: NOTE }] : []),
          ],
        },
      },
    });
    counts.words++;
  }

  for (const q of QUIZZES) {
    if (await prisma.quiz.findUnique({ where: { slug: q.slug } })) continue;
    const quiz = await prisma.quiz.create({
      data: { slug: q.slug, ...review, storyId: stories[q.story]?.id ?? null, minAge: q.minAge, maxAge: q.maxAge, translations: { create: { language: 'en', title: q.title, instructions: q.instructions, status: langStatus, reviewNotes: NOTE } } },
    });
    for (const [i, x] of q.questions.entries()) {
      const options = x.pairs
        ? (await Promise.all(x.pairs.map(async ([text, pic], k) => [
            { side: 'LEFT', matchKey: `p${k}`, translations: { create: { language: 'en', text } } },
            { side: 'RIGHT', matchKey: `p${k}`, imageAssetId: await picture(pic) },
          ]))).flat()
        : await Promise.all((x.options ?? []).map(async ([text, pic, correct]) => ({ isCorrect: !!correct, imageAssetId: pic ? await picture(pic) : null, ...(text ? { translations: { create: { language: 'en', text } } } : {}) })));
      await prisma.quizQuestion.create({
        data: {
          quizId: quiz.id,
          position: i + 1,
          type: x.type,
          minAge: x.minAge ?? 3,
          answerTrue: x.answerTrue ?? null,
          translations: { create: { language: 'en', prompt: x.prompt } },
          options: { create: options.map((o, k) => ({ ...o, position: k + 1 })) },
        },
      });
    }
    counts.quizzes++;
  }

  for (const g of GAMES) {
    if (await prisma.game.findUnique({ where: { slug: g.slug } })) continue;
    const items = [];
    for (const [key, label] of g.groups ?? []) items.push({ kind: 'GROUP', groupKey: key, label });
    for (const it of g.items ?? []) {
      if (it.slide) {
        const slide = stories[it.slide[0]]?.slides[it.slide[1] - 1];
        if (!slide?.illustrationAssetId) continue;
        items.push({ kind: 'ITEM', groupKey: it.group ?? null, imageAssetId: slide.illustrationAssetId });
      } else {
        items.push({ kind: 'ITEM', groupKey: it.group ?? null, imageAssetId: await picture(it.picture), label: word(it.word)?.[3] });
      }
    }
    await prisma.game.create({
      data: {
        slug: g.slug,
        type: g.type,
        ...review,
        storyId: g.story ? (stories[g.story]?.id ?? null) : null,
        imageAssetId: g.lineArt ? await picture(g.lineArt) : null,
        config: g.palette ? { palette: g.palette } : undefined,
        minAge: g.minAge,
        maxAge: g.maxAge,
        translations: { create: { language: 'en', title: g.title, instructions: g.instructions, status: langStatus, reviewNotes: NOTE } },
        items: {
          create: items.map((it, k) => ({
            position: k + 1,
            kind: it.kind,
            groupKey: it.groupKey,
            imageAssetId: it.imageAssetId ?? null,
            ...(it.label ? { translations: { create: { language: 'en', label: it.label } } } : {}),
          })),
        },
      },
    });
    counts.games++;
  }
  return counts;
}
