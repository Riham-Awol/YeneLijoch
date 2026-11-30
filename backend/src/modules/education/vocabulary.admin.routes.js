import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { boolParam } from '../../lib/pagination.js';
import { LANGS, slugify, slugSchema, toTranslationMap, translationSearch, translationsSchema } from '../../lib/i18n.js';
import { PERMISSIONS as P } from '../admin/permissions.js';
import { assertMedia, publicMedia } from '../media/media.service.js';
import { editorialRoutes } from '../library/editorial.js';
import { reviewFields } from '../../lib/workflow.js';

/*
 * Vocabulary words (/admin/education/vocabulary). Each language row is the word in that language,
 * with its definition, example and pronunciation recording. Language Reviewers approve each language.
 */
const age = z.coerce.number().int().min(3).max(10);
const nullableId = z.uuid().nullable().optional();
const wordText = {
  word: z.string().trim().min(1, 'Word is required').max(80),
  transliteration: z.string().trim().max(80).nullable().optional(),
  definition: z.string().trim().min(1, 'Definition is required').max(500),
  example: z.string().trim().max(500).nullable().optional(),
  pronunciationAssetId: nullableId,
};
const ageRange = (v) => v.minAge === undefined || v.maxAge === undefined || v.minAge <= v.maxAge;
const ageMessage = { path: ['maxAge'], message: 'Maximum age must be at least the minimum age' };

async function uniqueSlug(base) {
  const taken = new Set((await prisma.vocabularyWord.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } })).map((s) => s.slug));
  if (!taken.has(base)) return base;
  for (let i = 2; ; i++) if (!taken.has(`${base}-${i}`)) return `${base}-${i}`;
}

export const vocabularyAdminRoutes = () =>
  editorialRoutes({
    label: 'Word',
    kind: 'education',
    permissions: { read: P.CONTENT_READ, write: P.EDUCATION_MANAGE },
    languageReview: true,
    model: 'vocabularyWord',
    translationModel: 'vocabularyTranslation',
    parentKey: 'wordId',
    include: {
      translations: { include: { pronunciation: true } },
      image: true,
      story: { include: { translations: true } },
      community: { include: { translations: true } },
      category: { include: { translations: true } },
    },
    filterSchema: { storyId: z.uuid().optional(), communityId: z.uuid().optional(), isSample: boolParam },
    createSchema: z
      .object({ slug: slugSchema.optional(), imageAssetId: nullableId, communityId: nullableId, storyId: nullableId, categoryId: nullableId, minAge: age.default(3), maxAge: age.default(10), translations: translationsSchema(wordText) })
      .refine(ageRange, ageMessage),
    updateSchema: z
      .object({ slug: slugSchema.optional(), imageAssetId: nullableId, communityId: nullableId, storyId: nullableId, categoryId: nullableId, minAge: age.optional(), maxAge: age.optional(), translations: translationsSchema(wordText, { requireOne: false }).optional() })
      .refine(ageRange, ageMessage),
    where: (f) => ({
      ...(f.storyId ? { storyId: f.storyId } : {}),
      ...(f.communityId ? { communityId: f.communityId } : {}),
      ...(f.isSample !== undefined ? { isSample: f.isSample } : {}),
      ...(f.q ? translationSearch('translations', ['word', 'transliteration', 'definition'], f.q) : {}),
    }),
    async validateInput(input, existing) {
      const problems = [];
      if (input.storyId && !(await prisma.story.findUnique({ where: { id: input.storyId } }))) problems.push({ field: 'storyId', message: 'Story not found' });
      if (input.communityId && !(await prisma.culturalCommunity.findUnique({ where: { id: input.communityId } }))) problems.push({ field: 'communityId', message: 'Community not found' });
      if (input.categoryId && !(await prisma.culturalCategory.findUnique({ where: { id: input.categoryId } }))) problems.push({ field: 'categoryId', message: 'Category not found' });
      if (existing && (input.minAge ?? existing.minAge) > (input.maxAge ?? existing.maxAge)) problems.push({ field: 'maxAge', message: 'Maximum age must be at least the minimum age' });
      if (input.slug && input.slug !== existing?.slug && (await prisma.vocabularyWord.findUnique({ where: { slug: input.slug } }))) problems.push({ field: 'slug', message: 'This slug is already used' });
      if (problems.length) throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', problems);
      await assertMedia(input.imageAssetId, { kind: 'IMAGE', field: 'imageAssetId' });
      for (const l of LANGS) await assertMedia(input.translations?.[l]?.pronunciationAssetId, { kind: 'AUDIO', field: `translations.${l}.pronunciationAssetId` });
      if (!existing && !input.slug) {
        const t = input.translations.en || Object.values(input.translations).find(Boolean);
        input.slug = await uniqueSlug(slugify(t.transliteration || t.word) || 'word');
      }
    },
    data: (input) => Object.fromEntries(['slug', 'imageAssetId', 'communityId', 'storyId', 'categoryId', 'minAge', 'maxAge'].filter((k) => input[k] !== undefined).map((k) => [k, input[k]])),
    afterWrite: async () => {},
    completeness(w) {
      const problems = [];
      if (!w.translations.length) problems.push('Add the word in at least one language');
      if (!w.imageAssetId) problems.push('Add a picture: young children learn words from pictures');
      return problems;
    },
    toJson: (w) => ({
      id: w.id,
      slug: w.slug,
      imageAssetId: w.imageAssetId,
      image: publicMedia(w.image),
      storyId: w.storyId,
      story: w.story ? { id: w.story.id, slug: w.story.slug, title: w.story.translations.find((t) => t.language === w.story.originalLanguage)?.title ?? w.story.slug } : null,
      communityId: w.communityId,
      community: w.community ? { id: w.community.id, slug: w.community.slug, translations: toTranslationMap(w.community.translations, ['name']) } : null,
      categoryId: w.categoryId,
      minAge: w.minAge,
      maxAge: w.maxAge,
      isSample: w.isSample,
      translations: toTranslationMap(w.translations, Object.keys(wordText)),
      pronunciation: Object.fromEntries(LANGS.map((l) => [l, publicMedia(w.translations.find((t) => t.language === l)?.pronunciation)])),
      languages: LANGS.filter((l) => w.translations.some((t) => t.language === l)),
      languageStatus: Object.fromEntries(LANGS.map((l) => [l, w.translations.find((t) => t.language === l)?.status ?? null])),
      ...reviewFields(w),
    }),
  });
