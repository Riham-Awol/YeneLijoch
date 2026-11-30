import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderRoute, superAdmin } from './renderWithProviders.jsx';
import * as authService from '../services/authService.js';
import { storiesService } from '../services/storiesService.js';
import * as media from '../services/mediaService.js';

vi.mock('../services/healthService.js', () => ({ getHealth: vi.fn().mockResolvedValue({ status: 'ok', checks: { database: { status: 'up', latencyMs: 1 } } }) }));
vi.mock('../services/authService.js', () => ({ login: vi.fn(), restoreSession: vi.fn(), logout: vi.fn() }));
vi.mock('../services/libraryService.js', () => ({ educationService: {}, libraryService: { list: vi.fn().mockResolvedValue({ items: [{ id: 'cat1', translations: { en: { name: 'Festivals' } } }], page: 1, totalPages: 1, total: 1 }) } }));
vi.mock('../services/mediaService.js', () => ({ uploadMedia: vi.fn() }));
vi.mock('../services/storiesService.js', () => ({
  storiesService: { list: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn(), addCharacter: vi.fn(), updateCharacter: vi.fn(), deleteCharacter: vi.fn(), addSlide: vi.fn(), updateSlide: vi.fn(), deleteSlide: vi.fn(), reorder: vi.fn(), action: vi.fn(), languageAction: vi.fn(), setNarration: vi.fn(), removeNarration: vi.fn(), languageReviewers: vi.fn().mockResolvedValue([]) },
}));

const img = (id) => ({ id, url: `http://x/${id}.webp`, width: 1600, height: 1000, variants: { 480: { url: `http://x/${id}-480.webp` } } });
const slide = (n, extra = {}) => ({ id: `s${n}`, position: n, illustrationAssetId: `i${n}`, illustration: img(`i${n}`), factId: null, fact: null, translations: { en: { text: `Page ${n}` }, am: null, om: null }, dialogue: [], ...extra });
const story = (extra = {}) => ({
  id: 'st1', slug: 'flowers', kind: 'FICTION', originalLanguage: 'en', minAge: 3, maxAge: 8, isFeatured: false, isSample: false, status: 'DRAFT',
  cover: img('cover'), coverAssetId: 'cover', translations: { en: { title: 'Flowers for the New Year', description: 'd', learningObjectives: '' }, am: null, om: null },
  communities: [], categories: [{ id: 'cat1', translations: { en: { name: 'Festivals' } } }],
  characters: [{ id: 'c1', isFictional: true, translations: { en: { name: 'Hana' } }, reference: null }],
  slides: [slide(1), slide(2), slide(3)], checklist: [], updatedAt: '2026-11-30',
  languageReport: {
    isFullyMultilingual: false,
    languages: ['en', 'am', 'om'].map((language) => ({ language, isOriginal: language === 'en', exists: language !== 'om', status: language === 'en' ? 'APPROVED' : language === 'am' ? 'IN_REVIEW' : null, textComplete: language === 'en', missing: language === 'en' ? [] : ['Slide 1 text'], narration: { narrated: 0, total: 3, complete: false }, complete: false, assignedReviewerId: null })),
  },
  ...extra,
});

describe('story editor', () => {
  it('lists stories with cover, status and slide count', async () => {
    vi.mocked(authService.restoreSession).mockResolvedValue(superAdmin);
    vi.mocked(storiesService.list).mockResolvedValue({ items: [{ ...story(), slideCount: 10, status: 'PUBLISHED' }], page: 1, totalPages: 1, total: 1 });
    renderRoute('/stories');
    expect(await screen.findByText('Flowers for the New Year')).toBeInTheDocument();
    expect(screen.getByText('Published')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
  });

  it('reorders slides with the arrow buttons using stable ids', async () => {
    vi.mocked(authService.restoreSession).mockResolvedValue(superAdmin);
    vi.mocked(storiesService.get).mockResolvedValue(story());
    vi.mocked(storiesService.reorder).mockResolvedValue(story({ slides: [slide(1), { ...slide(3), position: 2 }, { ...slide(2), position: 3 }] }));
    renderRoute('/stories/st1?step=slides');
    await userEvent.click(await screen.findByRole('button', { name: 'Move slide 3 up' }));
    await waitFor(() => expect(storiesService.reorder).toHaveBeenCalledWith('st1', ['s1', 's3', 's2']));
  });

  it('replacing an illustration sends only the new image, never the text', async () => {
    vi.mocked(authService.restoreSession).mockResolvedValue(superAdmin);
    vi.mocked(storiesService.get).mockResolvedValue(story());
    vi.mocked(media.uploadMedia).mockResolvedValue(img('new'));
    vi.mocked(storiesService.updateSlide).mockResolvedValue(story());
    renderRoute('/stories/st1?step=slides');
    const file = new File(['x'], 'art.png', { type: 'image/png' });
    await userEvent.upload(await screen.findByLabelText('Illustration file'), file);
    await waitFor(() => expect(storiesService.updateSlide).toHaveBeenCalledWith('st1', 's1', { illustrationAssetId: 'new' }));
    expect(media.uploadMedia).toHaveBeenCalledWith(file, 'SLIDE_ILLUSTRATION', expect.any(Function));
  });

  it('saves slide text and dialogue for the chosen language', async () => {
    vi.mocked(authService.restoreSession).mockResolvedValue(superAdmin);
    vi.mocked(storiesService.get).mockResolvedValue(story());
    vi.mocked(storiesService.updateSlide).mockResolvedValue(story());
    renderRoute('/stories/st1?step=slides');
    await userEvent.click(await screen.findByRole('tab', { name: 'አማርኛ' }));
    await userEvent.type(screen.getByLabelText('Story text (Amharic)'), 'ገጽ አንድ');
    await userEvent.click(screen.getByRole('button', { name: 'Add a line' }));
    await userEvent.type(screen.getByLabelText('Line 1', { exact: true }), 'ሰላም!');
    // the live preview shows the Amharic text
    expect(screen.getByText('ገጽ አንድ', { selector: 'p' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Save slide' }));
    await waitFor(() =>
      expect(storiesService.updateSlide).toHaveBeenCalledWith('st1', 's1', {
        translations: { en: { text: 'Page 1' }, am: { text: 'ገጽ አንድ' }, om: null },
        factId: null,
        dialogue: [{ characterId: 'c1', translations: { am: { line: 'ሰላም!' } } }],
      }),
    );
  });

  it('review step shows missing content and the workflow actions', async () => {
    vi.mocked(authService.restoreSession).mockResolvedValue(superAdmin);
    vi.mocked(storiesService.get).mockResolvedValue(story({ checklist: [{ code: 'COVER', message: 'Upload a cover illustration' }] }));
    vi.mocked(storiesService.action).mockResolvedValue(story({ status: 'IN_REVIEW' }));
    renderRoute('/stories/st1?step=review');
    const problems = await screen.findByRole('list', { name: 'Problems' });
    expect(within(problems).getByText('Upload a cover illustration')).toBeInTheDocument();
    expect(screen.getByText('1 / 3')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(screen.getByText('2 / 3')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Submit for review' }));
    await waitFor(() => expect(storiesService.action).toHaveBeenCalledWith('st1', 'submit', ''));
  });

  it('translation page: side by side text, saves only what changed, narration upload and language review', async () => {
    vi.mocked(authService.restoreSession).mockResolvedValue({ ...superAdmin, permissions: [...superAdmin.permissions, 'reviews:language'] });
    vi.mocked(storiesService.get).mockResolvedValue(story());
    vi.mocked(storiesService.updateSlide).mockResolvedValue(story());
    vi.mocked(storiesService.setNarration).mockResolvedValue(story());
    vi.mocked(storiesService.languageAction).mockResolvedValue(story());
    vi.mocked(media.uploadMedia).mockResolvedValue({ id: 'aud1', kind: 'AUDIO', url: 'http://x/a.mp3', durationMs: 2000 });
    renderRoute('/stories/st1?step=translations');

    // English source next to the Amharic field
    expect(await screen.findByText('Page 2')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Slide 2 text (Amharic)'), 'ገጽ ሁለት');
    await userEvent.click(screen.getByRole('button', { name: 'Save Amharic text' }));
    await waitFor(() => expect(storiesService.updateSlide).toHaveBeenCalledTimes(1));
    expect(storiesService.updateSlide).toHaveBeenCalledWith('st1', 's2', { translations: { am: { text: 'ገጽ ሁለት' } } });

    await userEvent.upload(screen.getByLabelText('Slide 1 narration file'), new File(['x'], 'n.mp3', { type: 'audio/mpeg' }));
    await waitFor(() => expect(storiesService.setNarration).toHaveBeenCalledWith('st1', 's1', 'am', 'aud1'));
    expect(media.uploadMedia).toHaveBeenCalledWith(expect.any(File), 'NARRATION');

    // the Amharic version is waiting for review: approve
    await userEvent.click(screen.getByRole('button', { name: 'Approve' }));
    await waitFor(() => expect(storiesService.languageAction).toHaveBeenCalledWith('st1', 'am', 'approve', {}));
    expect(screen.getByText('Narration 0/3 slides')).toBeInTheDocument();
  });
});
