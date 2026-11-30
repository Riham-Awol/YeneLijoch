import { z } from 'zod';
import { LANGS } from '../../lib/i18n.js';

/*
 * Shared rules for Phase 6 activities: age bands, stars, game settings and completeness checks.
 * Used by the admin editors (validation) and the child API (adaptation and scoring).
 */

export const BANDS = ['3-5', '6-8', '9-10'];

/** Children are 2–12 in profiles. Activities are designed for 3–10, so ages outside are clamped. */
export const activityAge = (age) => Math.min(10, Math.max(3, age));
export const bandForAge = (age) => {
  const a = activityAge(age);
  return a <= 5 ? '3-5' : a <= 8 ? '6-8' : '9-10';
};

/**
 * Stars reward finishing and accuracy, never time spent. Finishing always earns at least one star.
 * Without a score (e.g. colouring), finishing earns three.
 */
export function starsFor(score, maxScore) {
  if (!maxScore) return 3;
  const ratio = score / maxScore;
  return ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
}

/** How much of each game a child gets per age band (admins can override in the game's config). */
export const GAME_RULES = {
  CULTURAL_MATCHING: { unit: 'pairs', perBand: { '3-5': 3, '6-8': 4, '9-10': 6 } },
  MEMORY_CARDS: { unit: 'pairs', perBand: { '3-5': 3, '6-8': 6, '9-10': 8 } },
  PICTURE_SORTING: { unit: 'pictures', perBand: { '3-5': 4, '6-8': 6, '9-10': 8 } },
  STORY_PUZZLE: { unit: 'pictures', perBand: { '3-5': 3, '6-8': 5, '9-10': 6 } },
  COLORING: { unit: null, perBand: null },
  LISTENING: { unit: 'rounds', perBand: { '3-5': 3, '6-8': 5, '9-10': 6 } },
};
export const GAME_TYPES = Object.keys(GAME_RULES);
/** Listening: answer choices shown per round. */
export const LISTENING_CHOICES = { '3-5': 2, '6-8': 3, '9-10': 4 };
export const DEFAULT_PALETTE = ['#E53935', '#FB8C00', '#FDD835', '#43A047', '#1E88E5', '#8E24AA', '#6D4C41', '#212121', '#FFFFFF'];

const hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Use a colour like #1E88E5');
export const gameConfigSchema = z
  .object({
    perBand: z.object(Object.fromEntries(BANDS.map((b) => [b, z.number().int().min(1).max(20).optional()]))).partial().optional(),
    palette: z.array(hex).min(2).max(16).optional(),
  })
  .strict();

/** Resolved settings for one age band. */
export function gameSettings(game, band) {
  const rule = GAME_RULES[game.type];
  const cfg = game.config || {};
  return {
    count: rule.perBand ? (cfg.perBand?.[band] ?? rule.perBand[band]) : null,
    unit: rule.unit,
    choices: game.type === 'LISTENING' ? LISTENING_CHOICES[band] : null,
    palette: game.type === 'COLORING' ? (cfg.palette ?? DEFAULT_PALETTE) : null,
  };
}

const textIn = (rows, lang, field) => !!rows?.find((t) => t.language === lang)?.[field]?.trim();

/* ── Completeness (blocks submit / approve / publish) ── */

export function quizProblems(quiz) {
  const lang = quiz.originalLanguage;
  const problems = [];
  if (!textIn(quiz.translations, lang, 'title')) problems.push(`Add a title in ${lang}`);
  if (!quiz.questions.length) problems.push('Add at least one question');
  for (const q of quiz.questions) {
    const label = `Question ${q.position}`;
    if (!textIn(q.translations, lang, 'prompt')) problems.push(`${label}: write the question in ${lang}`);
    const correct = q.options.filter((o) => o.isCorrect).length;
    switch (q.type) {
      case 'TRUE_FALSE':
        if (q.answerTrue === null || q.answerTrue === undefined) problems.push(`${label}: choose true or false`);
        break;
      case 'MATCHING': {
        const keys = [...new Set(q.options.map((o) => o.matchKey))];
        const pairs = keys.filter((k) => k && q.options.filter((o) => o.matchKey === k && o.side === 'LEFT').length === 1 && q.options.filter((o) => o.matchKey === k && o.side === 'RIGHT').length === 1);
        if (pairs.length < 2 || pairs.length !== keys.length || pairs.length * 2 !== q.options.length) problems.push(`${label}: add at least 2 complete pairs (one left and one right card per pair)`);
        if (q.options.some((o) => !o.imageAssetId && !textIn(o.translations, lang, 'text'))) problems.push(`${label}: every card needs a picture or text`);
        break;
      }
      default: {
        if (q.options.length < 2) problems.push(`${label}: add at least 2 answers`);
        if (correct !== 1) problems.push(`${label}: mark exactly one correct answer`);
        if (q.type === 'PICTURE_CHOICE' && q.options.some((o) => !o.imageAssetId)) problems.push(`${label}: every answer needs a picture`);
        if (q.type !== 'PICTURE_CHOICE' && q.options.some((o) => !o.imageAssetId && !textIn(o.translations, lang, 'text'))) problems.push(`${label}: every answer needs text or a picture`);
        if (q.type === 'AUDIO_CHOICE' && !q.audioAssetId) problems.push(`${label}: upload the sound to identify`);
        if (q.type === 'STORY_COMPREHENSION' && !quiz.storyId) problems.push(`${label}: story questions need the quiz to be linked to a story`);
      }
    }
  }
  return problems;
}

export function gameProblems(game) {
  const lang = game.originalLanguage;
  const problems = [];
  if (!textIn(game.translations, lang, 'title')) problems.push(`Add a title in ${lang}`);
  const items = game.items.filter((i) => i.kind === 'ITEM');
  const groups = game.items.filter((i) => i.kind === 'GROUP');
  const needImages = (min) => {
    if (items.length < min) problems.push(`Add at least ${min} pictures`);
    if (items.some((i) => !i.imageAssetId)) problems.push('Every card needs a picture');
  };
  switch (game.type) {
    case 'CULTURAL_MATCHING':
      needImages(2);
      if (items.some((i) => !textIn(i.translations, lang, 'label'))) problems.push(`Every picture needs its word in ${lang}`);
      break;
    case 'MEMORY_CARDS':
      needImages(2);
      break;
    case 'STORY_PUZZLE':
      needImages(3);
      break;
    case 'PICTURE_SORTING': {
      if (groups.length < 2) problems.push('Add at least 2 groups');
      if (groups.some((g) => !g.groupKey || !textIn(g.translations, lang, 'label'))) problems.push(`Every group needs a key and a name in ${lang}`);
      if (new Set(groups.map((g) => g.groupKey)).size !== groups.length) problems.push('Group keys must be different');
      needImages(2);
      if (items.some((i) => !groups.some((g) => g.groupKey === i.groupKey))) problems.push('Every picture must belong to one of the groups');
      break;
    }
    case 'COLORING':
      if (!game.imageAssetId) problems.push('Upload the line-art picture to colour');
      break;
    case 'LISTENING':
      needImages(2);
      if (items.some((i) => !i.audioAssetId)) problems.push('Every picture needs its sound');
      break;
  }
  return problems;
}

/* ── Language versions ── */

/** What a language version still needs. Text that exists in the original language must exist here too. */
export function languageGaps(parent, lang, { childRows, childFields, nested }) {
  const orig = parent.originalLanguage;
  const missing = [];
  if (!textIn(parent.translations, lang, 'title')) missing.push('title');
  for (const row of childRows(parent)) {
    for (const f of childFields) if (textIn(row.translations, orig, f) && !textIn(row.translations, lang, f)) missing.push(`${row.position}.${f}`);
    for (const sub of nested ? nested(row) : []) if (textIn(sub.translations, orig, 'text') && !textIn(sub.translations, lang, 'text')) missing.push(`${row.position}.option`);
  }
  return missing;
}

export function languageReportFor(parent, opts) {
  return LANGS.map((language) => {
    const header = parent.translations.find((t) => t.language === language);
    const missing = languageGaps(parent, language, opts);
    return { language, isOriginal: language === parent.originalLanguage, exists: !!header, status: header?.status ?? null, reviewNotes: header?.reviewNotes ?? null, missing, complete: !!header && !missing.length };
  });
}

export const QUIZ_LANG = { childRows: (q) => q.questions, childFields: ['prompt'], nested: (row) => row.options };
export const GAME_LANG = { childRows: (g) => g.items, childFields: ['label'] };
