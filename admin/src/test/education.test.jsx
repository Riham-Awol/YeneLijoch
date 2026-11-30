import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderRoute, superAdmin } from './renderWithProviders.jsx';
import * as authService from '../services/authService.js';
import { educationService } from '../services/libraryService.js';
import { toBody, toDraft } from '../education/questionDraft.js';

vi.mock('../services/healthService.js', () => ({ getHealth: vi.fn().mockResolvedValue({ status: 'ok', checks: { database: { status: 'up', latencyMs: 1 } } }) }));
vi.mock('../services/authService.js', () => ({ login: vi.fn(), restoreSession: vi.fn(), logout: vi.fn() }));
vi.mock('../services/mediaService.js', () => ({ uploadMedia: vi.fn() }));
vi.mock('../services/storiesService.js', () => ({ storiesService: { list: vi.fn().mockResolvedValue({ items: [{ id: 'st1', translations: { en: { title: 'Coffee with Grandma' } } }] }) } }));
vi.mock('../services/libraryService.js', () => ({
  libraryService: { list: vi.fn().mockResolvedValue({ items: [], page: 1, totalPages: 1, total: 0 }) },
  educationService: { list: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn(), action: vi.fn(), languageDecision: vi.fn(), sub: vi.fn() },
}));

const t = (en) => ({ en, am: null, om: null });
const report = (missing = []) => ['en', 'am', 'om'].map((language) => ({ language, isOriginal: language === 'en', exists: language === 'en', status: language === 'en' ? 'DRAFT' : null, reviewNotes: null, missing: language === 'en' ? [] : missing, complete: language === 'en' }));
const question = (n, extra = {}) => ({
  id: `q${n}`, position: n, type: 'MULTIPLE_CHOICE', minAge: 3, answerTrue: null, imageAssetId: null, image: null, audioAssetId: null, audio: null,
  translations: t({ prompt: `Question ${n}?`, explanation: null, promptAudioAssetId: null }), promptAudio: { en: null, am: null, om: null },
  options: [{ id: `o${n}a`, position: 1, isCorrect: true, side: null, matchKey: null, imageAssetId: null, image: null, translations: t({ text: 'Jebena' }) }, { id: `o${n}b`, position: 2, isCorrect: false, side: null, matchKey: null, imageAssetId: null, image: null, translations: t({ text: 'Mesob' }) }],
  ...extra,
});
const quiz = (extra = {}) => ({
  id: 'qz1', slug: 'coffee-quiz', originalLanguage: 'en', storyId: 'st1', communityId: null, categoryId: null, minAge: 3, maxAge: 8, isSample: false, status: 'DRAFT',
  translations: t({ title: 'Coffee with Grandma', instructions: 'Choose.' }), languageStatus: { en: 'DRAFT', am: null, om: null },
  questions: [question(1), question(2)], checklist: [], languageReport: report(), updatedAt: '2026-11-30', ...extra,
});

describe('question editor helpers', () => {
  it('builds matching pairs and true/false bodies, removing emptied languages', () => {
    const d = toDraft(null);
    d.type = 'MATCHING';
    d.prompt.en = 'Match';
    d.options = [
      { isCorrect: false, side: 'LEFT', matchKey: 'p0', text: { en: 'Buna', am: 'ቡና', om: '' }, imageAssetId: null },
      { isCorrect: false, side: 'RIGHT', matchKey: 'p0', text: { en: '', am: '', om: '' }, imageAssetId: 'img1' },
    ];
    const body = toBody(d);
    expect(body.options).toEqual([
      { isCorrect: false, side: 'LEFT', matchKey: 'p0', imageAssetId: null, translations: { en: { text: 'Buna' }, am: { text: 'ቡና' } } },
      { isCorrect: false, side: 'RIGHT', matchKey: 'p0', imageAssetId: 'img1', translations: {} },
    ]);

    const existing = question(1, { translations: { en: { prompt: 'Is it true?' }, am: { prompt: 'እውነት ነው?' }, om: null } });
    const tf = toDraft(existing);
    tf.type = 'TRUE_FALSE';
    tf.answerTrue = false;
    tf.prompt.am = '';
    expect(toBody(tf, existing)).toMatchObject({ type: 'TRUE_FALSE', answerTrue: false, options: [], translations: { en: { prompt: 'Is it true?' }, am: null } });
  });
});

describe('quiz editor', () => {
  it('lists quizzes with checklist state', async () => {
    vi.mocked(authService.restoreSession).mockResolvedValue(superAdmin);
    vi.mocked(educationService.list).mockResolvedValue({ items: [quiz({ checklist: ['Question 2: mark exactly one correct answer'] })], page: 1, totalPages: 1, total: 1 });
    renderRoute('/education/quizzes');
    expect(await screen.findByText('Coffee with Grandma')).toBeInTheDocument();
    expect(screen.getByText('1 to fix')).toBeInTheDocument();
    expect(screen.getByText(/2 questions · ages 3–8/)).toBeInTheDocument();
  });

  it('adds a true/false question and reorders questions by id', async () => {
    vi.mocked(authService.restoreSession).mockResolvedValue(superAdmin);
    vi.mocked(educationService.get).mockResolvedValue(quiz());
    vi.mocked(educationService.sub).mockResolvedValue(quiz());
    renderRoute('/education/quizzes/qz1');
    await userEvent.click(await screen.findByRole('button', { name: 'Move 2 up' }));
    await waitFor(() => expect(educationService.sub).toHaveBeenCalledWith('quizzes', 'qz1', 'put', 'questions/order', { ids: ['q2', 'q1'] }));

    await userEvent.click(screen.getByRole('button', { name: 'Add question' }));
    const editor = screen.getByLabelText('Question editor');
    await userEvent.selectOptions(within(editor).getByLabelText('Question type'), 'TRUE_FALSE');
    await userEvent.type(within(editor).getByLabelText('Question (English)'), 'The calendar has 13 months.');
    await userEvent.click(within(editor).getByLabelText('True'));
    await userEvent.click(within(editor).getByRole('button', { name: 'Save question' }));
    await waitFor(() =>
      expect(educationService.sub).toHaveBeenCalledWith('quizzes', 'qz1', 'post', 'questions', expect.objectContaining({ type: 'TRUE_FALSE', answerTrue: true, options: [], translations: { en: { prompt: 'The calendar has 13 months.', explanation: null, promptAudioAssetId: null } } })),
    );
  });

  it('shows what a language version is missing and lets a Language Reviewer approve complete ones', async () => {
    vi.mocked(authService.restoreSession).mockResolvedValue(superAdmin);
    vi.mocked(educationService.get).mockResolvedValue(quiz({ languageReport: report(['title', '1.prompt']).map((r) => (r.language === 'am' ? { ...r, exists: true, status: 'DRAFT' } : r)) }));
    vi.mocked(educationService.languageDecision).mockResolvedValue(quiz());
    renderRoute('/education/quizzes/qz1');
    expect(await screen.findByText('Missing: title, 1.prompt')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Approve Amharic' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Approve English' }));
    await waitFor(() => expect(educationService.languageDecision).toHaveBeenCalledWith('quizzes', 'qz1', 'en', 'approve', undefined));
  });
});

describe('game editor', () => {
  it('creates a game with per-age settings', async () => {
    vi.mocked(authService.restoreSession).mockResolvedValue(superAdmin);
    vi.mocked(educationService.create).mockResolvedValue({ ...quiz(), id: 'g1', type: 'MEMORY_CARDS', items: [], config: null, image: null, questions: undefined });
    vi.mocked(educationService.get).mockResolvedValue({ ...quiz(), id: 'g1', type: 'MEMORY_CARDS', items: [], config: null, image: null, questions: undefined });
    renderRoute('/education/games/new');
    await userEvent.selectOptions(await screen.findByLabelText('Game type'), 'MEMORY_CARDS');
    await userEvent.type(screen.getByLabelText('Title (English)'), 'Picture memory');
    await userEvent.type(screen.getByLabelText('Ages 3–5'), '2');
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));
    await waitFor(() =>
      expect(educationService.create).toHaveBeenCalledWith('games', expect.objectContaining({ type: 'MEMORY_CARDS', config: { perBand: { '3-5': 2 } }, translations: { en: { title: 'Picture memory', instructions: null } } })),
    );
  });
});
