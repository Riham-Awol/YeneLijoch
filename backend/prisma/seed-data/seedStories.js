/*
 * Two development sample stories, illustrated with the original artwork from the earlier
 * YeneLijoch prototype (prisma/seed-data/stories/*). They are flagged isSample and only
 * published outside production. Text is a simple retelling: practices are described as
 * what this fictional family does, not as rules for any community.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storeUpload } from '../../src/modules/media/media.service.js';
import { STORY_TRANSLATIONS } from './storyTranslations.js';

const dir = path.dirname(fileURLToPath(import.meta.url));

export const SAMPLE_STORIES = [
  {
    slug: 'grandmas-coffee-ceremony',
    art: 'buna',
    categories: ['food-and-cooking', 'family-and-everyday-life'],
    minAge: 3,
    maxAge: 8,
    title: "Grandma's Coffee Ceremony",
    description: 'Hana and Dawit help Grandma make coffee the way their family does.',
    objectives: 'Name the jebena and the sini\nDescribe the steps of making coffee at home\nUnderstand that sharing coffee is about being together',
    characters: [
      { key: 'hana', name: 'Hana', description: 'A curious six-year-old girl who loves helping.', clothing: 'White cotton dress with a woven green, yellow and red border', notes: 'Two round hair puffs. Warm brown skin. Always the shortest character.' },
      { key: 'dawit', name: 'Dawit', description: "Hana's older brother, eight years old.", clothing: 'Blue shirt, dark trousers', notes: 'Short black hair. Slightly taller than Hana.' },
      { key: 'grandma', name: 'Grandma', description: 'The children\'s grandmother.', clothing: 'White dress and white shawl (netela) with a woven border', notes: 'Grey hair under the shawl. Kind smile.' },
    ],
    slides: [
      { text: 'Hana and her brother Dawit visit Grandma. Fresh green grass is spread on the floor.', dialogue: [['grandma', 'Selam! Today we will make coffee together.']] },
      { text: 'First, Grandma washes the green coffee beans. Then she roasts them in a flat pan over glowing charcoal. Sizzle, crackle!' },
      { text: 'The beans turn dark brown and smell wonderful. Dawit helps pound them into powder.', dialogue: [['dawit', 'Thump, thump!']] },
      { text: 'The coffee boils in the jebena, a round clay pot. Sweet incense smoke curls up, and the popcorn goes pop, pop, pop!' },
      { text: 'Grandma pours the coffee into little cups called sini. Hana and Dawit get warm milk tea.' },
      { text: "In Grandma's home, coffee is served in three rounds: abol, tona and bereka. Coffee time is really about being together and talking.", dialogue: [['hana', 'Can we make coffee again tomorrow?']] },
    ],
  },
  {
    slug: 'flowers-for-the-new-year',
    art: 'enkutatash',
    featured: true,
    categories: ['festivals-and-celebrations'],
    minAge: 3,
    maxAge: 8,
    title: 'Flowers for the New Year',
    description: 'The rains end, the hills turn yellow, and Hana and Dawit get ready for Enkutatash.',
    objectives: 'Name the Adey Abeba flower\nKnow that the Ethiopian New Year comes in September\nLearn that the Ethiopian calendar has 13 months',
    characters: [
      { key: 'hana', name: 'Hana', description: 'A curious six-year-old girl.', clothing: 'White cotton dress with a woven green, yellow and red border', notes: 'Two round hair puffs.' },
      { key: 'dawit', name: 'Dawit', description: "Hana's older brother.", clothing: 'Blue shirt, dark trousers', notes: 'Short black hair.' },
    ],
    slides: [
      { text: 'For months it rains and rains. This is the big rainy season, called Kiremt. The hills drink up all the water.' },
      { text: 'Then, in September, the sun comes out! The hills turn bright yellow with Adey Abeba flowers. It is almost the Ethiopian New Year: Enkutatash.' },
      { text: 'Hana and her friends pick flowers and go from house to house singing.', dialogue: [['hana', 'Abebayehosh!']] },
      { text: 'Dawit and his friends give their neighbours bright drawings they made. The neighbours say thank you.', dialogue: [['dawit', 'Happy New Year!']] },
      { text: 'Did you know? The Ethiopian calendar has 13 months! Twelve months have 30 days, and the little 13th month, Pagume, has 5 or 6 days.' },
    ],
  },
];

const art = (folder, file) => readFile(path.join(dir, 'stories', folder, `${file}.webp`));
const SAMPLE_NOTE = 'Seeded sample translation: needs a real Language Reviewer.';

/**
 * Adds the Amharic/Afaan Oromoo versions and the placeholder narration to a seeded story.
 * Idempotent: only missing pieces are created.
 */
async function ensureLanguagesAndNarration(prisma, s, { withSamples }) {
  const story = await prisma.story.findUnique({
    where: { slug: s.slug },
    include: { translations: true, characters: { orderBy: { sortOrder: 'asc' }, include: { translations: true } }, slides: { orderBy: { position: 'asc' }, include: { translations: true, narrations: true, dialogue: { orderBy: { position: 'asc' }, include: { translations: true } } } } },
  });
  const status = withSamples ? 'APPROVED' : 'DRAFT';
  for (const [lang, tr] of Object.entries(STORY_TRANSLATIONS[s.slug] || {})) {
    if (!story.translations.some((t) => t.language === lang)) {
      await prisma.storyTranslation.create({ data: { storyId: story.id, language: lang, title: tr.title, description: tr.description, learningObjectives: tr.objectives, status, reviewNotes: SAMPLE_NOTE } });
    }
    for (const [i, c] of story.characters.entries()) {
      const name = tr.characters[s.characters[i].key];
      if (name && !c.translations.some((t) => t.language === lang)) await prisma.characterTranslation.create({ data: { characterId: c.id, language: lang, name } });
    }
    for (const [i, slide] of story.slides.entries()) {
      const [text, lines] = tr.slides[i];
      if (!slide.translations.some((t) => t.language === lang)) await prisma.slideTranslation.create({ data: { slideId: slide.id, language: lang, text } });
      for (const [j, d] of slide.dialogue.entries()) {
        if (lines[j] && !d.translations.some((t) => t.language === lang)) await prisma.dialogueTranslation.create({ data: { dialogueId: d.id, language: lang, line: lines[j] } });
      }
    }
  }
  for (const lang of ['en', 'am', 'om']) {
    for (const slide of story.slides) {
      if (slide.narrations.some((n) => n.language === lang)) continue;
      const file = path.join(dir, 'narration', s.slug, lang, `${String(slide.position).padStart(2, '0')}.mp3`);
      const buffer = await readFile(file).catch(() => null);
      if (!buffer) continue;
      const audio = await storeUpload({ buffer, originalName: `${s.slug}-${lang}-${slide.position}.mp3`, purpose: 'NARRATION' });
      await prisma.slideNarration.create({ data: { slideId: slide.id, language: lang, mediaAssetId: audio.id } });
    }
  }
}

export async function seedStories(prisma, { withSamples }) {
  let created = 0;
  for (const s of SAMPLE_STORIES) {
    if (await prisma.story.findUnique({ where: { slug: s.slug } })) {
      await ensureLanguagesAndNarration(prisma, s, { withSamples });
      continue;
    }
    const upload = async (file, purpose) => (await storeUpload({ buffer: await art(s.art, file), originalName: `${s.art}-${file}.webp`, purpose })).id;
    const categories = await prisma.culturalCategory.findMany({ where: { slug: { in: s.categories } }, select: { id: true } });

    const story = await prisma.story.create({
      data: {
        slug: s.slug,
        isSample: true,
        isFeatured: !!s.featured,
        minAge: s.minAge,
        maxAge: s.maxAge,
        coverAssetId: await upload('cover', 'STORY_COVER'),
        status: withSamples ? 'PUBLISHED' : 'DRAFT',
        publishedAt: withSamples ? new Date() : null,
        reviewNotes: 'Seeded sample story: awaiting cultural and language review.',
        translations: { create: { language: 'en', title: s.title, description: s.description, learningObjectives: s.objectives, status: withSamples ? 'APPROVED' : 'DRAFT', reviewNotes: 'Seeded sample: needs a real Language Reviewer.' } },
        categories: { create: categories.map((c) => ({ categoryId: c.id })) },
      },
    });

    const charId = {};
    for (const [i, c] of s.characters.entries()) {
      const row = await prisma.storyCharacter.create({
        data: { storyId: story.id, sortOrder: i, isFictional: true, visualNotes: c.notes, translations: { create: { language: 'en', name: c.name, description: c.description, clothingDescription: c.clothing } } },
      });
      charId[c.key] = row.id;
    }

    for (const [i, slide] of s.slides.entries()) {
      await prisma.storySlide.create({
        data: {
          storyId: story.id,
          position: i + 1,
          illustrationAssetId: await upload(String(i + 1).padStart(2, '0'), 'SLIDE_ILLUSTRATION'),
          translations: { create: { language: 'en', text: slide.text } },
          dialogue: { create: (slide.dialogue || []).map(([who, line], position) => ({ characterId: charId[who], position, translations: { create: { language: 'en', line } } })) },
        },
      });
    }
    await ensureLanguagesAndNarration(prisma, s, { withSamples });
    created++;
  }
  return created;
}
