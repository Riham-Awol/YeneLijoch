import { LANGUAGES } from '../../auth/permissions.js';

/**
 * Converts form values { en: {name:''}, am: {...} } to API input: empty languages are dropped (or nulled on edit).
 * `required` = the field that decides whether a language is present.
 */
export function toTranslationInput(values, required, { editing = false } = {}) {
  const out = {};
  for (const { code } of LANGUAGES) {
    const v = values?.[code] || {};
    const present = (v[required] || '').trim();
    if (present) out[code] = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeof x === 'string' ? (x.trim() || null) : x]));
    else if (editing) out[code] = null;
  }
  return out;
}

export const emptyTranslations = (fields) => Object.fromEntries(LANGUAGES.map((l) => [l.code, Object.fromEntries(fields.map((f) => [f, '']))]));

export const fromTranslationMap = (map, fields) =>
  Object.fromEntries(LANGUAGES.map((l) => [l.code, Object.fromEntries(fields.map((f) => [f, map?.[l.code]?.[f] ?? '']))]));
