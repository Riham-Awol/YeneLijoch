import { LANGS, toTranslationMap } from '../../lib/i18n.js';
import { imageForApp, publicMedia } from '../media/media.service.js';
import { reviewFields } from '../../lib/workflow.js';

export const MIN_SLIDES = 3;

export const storyInclude = {
  translations: true,
  cover: true,
  communities: { include: { community: { include: { translations: true } } } },
  categories: { include: { category: { include: { translations: true } } } },
  characters: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }], include: { translations: true, reference: true } },
  slides: {
    orderBy: { position: 'asc' },
    include: {
      translations: true,
      illustration: true,
      fact: { include: { translations: true } },
      dialogue: { orderBy: { position: 'asc' }, include: { translations: true } },
    },
  },
};

/** Problems that block submitting / approving / publishing. Empty = complete. */
export function storyChecklist(story) {
  const L = story.originalLanguage;
  const problems = [];
  const t = story.translations.find((x) => x.language === L);
  if (!t?.title?.trim()) problems.push({ code: 'TITLE', message: `Add a title in the original language (${L})` });
  if (!t?.description?.trim()) problems.push({ code: 'DESCRIPTION', message: `Add a description in the original language (${L})` });
  if (!story.coverAssetId) problems.push({ code: 'COVER', message: 'Upload a cover illustration' });
  if (!story.categories.length) problems.push({ code: 'CATEGORY', message: 'Choose at least one category' });
  if (story.minAge > story.maxAge) problems.push({ code: 'AGE', message: 'The age range is not valid' });
  if (story.slides.length < MIN_SLIDES) problems.push({ code: 'SLIDES', message: `A story needs at least ${MIN_SLIDES} slides (it has ${story.slides.length})` });
  for (const c of story.characters) {
    if (!c.translations.find((x) => x.language === L)?.name?.trim()) problems.push({ code: 'CHARACTER_NAME', message: `A character has no name in ${L}` });
  }
  for (const s of story.slides) {
    const n = `Slide ${s.position}`;
    if (!s.illustrationAssetId) problems.push({ code: 'ILLUSTRATION', slideId: s.id, message: `${n}: upload an illustration` });
    if (!s.translations.find((x) => x.language === L)?.text?.trim()) problems.push({ code: 'SLIDE_TEXT', slideId: s.id, message: `${n}: add the story text in ${L}` });
    if (s.dialogue.some((d) => !d.translations.find((x) => x.language === L)?.line?.trim())) problems.push({ code: 'DIALOGUE', slideId: s.id, message: `${n}: a dialogue line has no text in ${L}` });
    if (s.fact && s.fact.status !== 'PUBLISHED') problems.push({ code: 'FACT', slideId: s.id, message: `${n}: the attached cultural fact is not published yet` });
  }
  return problems;
}

const name = (rows) => toTranslationMap(rows, ['name']);

export function adminStoryJson(s) {
  return {
    id: s.id,
    slug: s.slug,
    kind: s.kind,
    originalLanguage: s.originalLanguage,
    minAge: s.minAge,
    maxAge: s.maxAge,
    isFeatured: s.isFeatured,
    isSample: s.isSample,
    cover: publicMedia(s.cover),
    coverAssetId: s.coverAssetId,
    translations: toTranslationMap(s.translations, ['title', 'description', 'learningObjectives']),
    languages: LANGS.filter((l) => s.translations.some((t) => t.language === l && t.title)),
    communities: s.communities.map((x) => ({ id: x.community.id, slug: x.community.slug, translations: name(x.community.translations) })),
    categories: s.categories.map((x) => ({ id: x.category.id, slug: x.category.slug, translations: name(x.category.translations) })),
    characters: (s.characters || []).map((c) => ({
      id: c.id,
      sortOrder: c.sortOrder,
      isFictional: c.isFictional,
      visualNotes: c.visualNotes,
      referenceAssetId: c.referenceAssetId,
      reference: publicMedia(c.reference),
      translations: toTranslationMap(c.translations, ['name', 'description', 'clothingDescription']),
    })),
    slides: (s.slides || []).map((sl) => ({
      id: sl.id,
      position: sl.position,
      illustrationAssetId: sl.illustrationAssetId,
      illustration: publicMedia(sl.illustration),
      factId: sl.factId,
      fact: sl.fact ? { id: sl.fact.id, status: sl.fact.status, translations: toTranslationMap(sl.fact.translations, ['title', 'body']) } : null,
      translations: toTranslationMap(sl.translations, ['text']),
      dialogue: sl.dialogue.map((d) => ({ id: d.id, characterId: d.characterId, position: d.position, translations: toTranslationMap(d.translations, ['line']) })),
    })),
    slideCount: s.slides?.length ?? s._count?.slides ?? 0,
    checklist: s.slides ? storyChecklist(s) : undefined,
    ...reviewFields(s),
  };
}

export { imageForApp };
