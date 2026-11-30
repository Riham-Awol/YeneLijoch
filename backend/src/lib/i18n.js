import { z } from 'zod';

export const LANGS = ['en', 'am', 'om'];
export const langSchema = z.enum(LANGS);

/**
 * Input shape for multilingual fields: { en?: {...}, am?: {...}, om?: {...} }.
 * A language set to null is removed. At least one language must be present when `requireOne`.
 */
export function translationsSchema(fields, { requireOne = true } = {}) {
  const obj = z.object(fields);
  const schema = z.object({ en: obj.nullable().optional(), am: obj.nullable().optional(), om: obj.nullable().optional() });
  return requireOne
    ? schema.refine((t) => LANGS.some((l) => t[l]), { message: 'Provide at least one language (en, am or om)' })
    : schema;
}

/** Rows [{language, ...}] → { en: {...}, am: {...}, om: {...} } (missing languages are null). */
export function toTranslationMap(rows = [], fields) {
  const out = { en: null, am: null, om: null };
  for (const r of rows) out[r.language] = Object.fromEntries(fields.map((f) => [f, r[f] ?? null]));
  return out;
}

/**
 * Picks the best translation for a reader: requested language, then English, then any.
 * Returns { ...fields, language, isFallback } or null.
 */
export function localize(rows = [], lang, fields) {
  const pick = rows.find((r) => r.language === lang) || rows.find((r) => r.language === 'en') || rows[0];
  if (!pick) return null;
  return { ...Object.fromEntries(fields.map((f) => [f, pick[f] ?? null])), language: pick.language, isFallback: pick.language !== lang };
}

/** Upserts/deletes translation rows inside a transaction. */
export async function writeTranslations(tx, model, parentKey, parentId, translations = {}) {
  for (const language of LANGS) {
    if (!(language in translations) || translations[language] === undefined) continue;
    const value = translations[language];
    const where = { [`${parentKey}_language`]: { [parentKey]: parentId, language } };
    if (value === null) {
      await tx[model].deleteMany({ where: { [parentKey]: parentId, language } });
    } else {
      await tx[model].upsert({ where, create: { [parentKey]: parentId, language, ...value }, update: value });
    }
  }
}

/** Builds a Prisma filter matching any of the given text fields in any language. */
export const translationSearch = (relation, fields, q) => ({
  [relation]: { some: { OR: fields.map((f) => ({ [f]: { contains: q } })) } },
});

export function slugify(text) {
  return String(text || '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export const slugSchema = z
  .string()
  .trim()
  .min(2, 'Slug is too short')
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens');

/**
 * Languages whose text really changed: compares the input with stored rows field by field.
 * A language set to null counts as changed only if it existed.
 */
export function changedLanguages(existingRows = [], input = {}, fields) {
  const out = [];
  for (const lang of LANGS) {
    if (!(lang in input) || input[lang] === undefined) continue;
    const before = existingRows.find((r) => r.language === lang);
    const after = input[lang];
    if (after === null) {
      if (before) out.push(lang);
      continue;
    }
    if (!before || fields.some((f) => (after[f] ?? null) !== (before[f] ?? null) && after[f] !== undefined)) out.push(lang);
  }
  return out;
}
