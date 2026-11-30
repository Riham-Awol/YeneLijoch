import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderRoute, superAdmin, storyEditor } from './renderWithProviders.jsx';
import * as authService from '../services/authService.js';
import { libraryService } from '../services/libraryService.js';

vi.mock('../services/healthService.js', () => ({ getHealth: vi.fn().mockResolvedValue({ status: 'ok', checks: { database: { status: 'up', latencyMs: 1 } } }) }));
vi.mock('../services/authService.js', () => ({ login: vi.fn(), restoreSession: vi.fn(), logout: vi.fn() }));
vi.mock('../services/libraryService.js', () => ({ educationService: {}, libraryService: { list: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn(), archive: vi.fn(), restore: vi.fn(), action: vi.fn() } }));

const t3 = (en, am, om) => ({ en: { name: en }, am: am ? { name: am } : null, om: om ? { name: om } : null });
const page = (items, extra = {}) => ({ items, page: 1, pageSize: 20, total: items.length, totalPages: 1, ...extra });
const categories = [{ id: 'cat1', slug: 'dance', translations: t3('Dance', 'ጭፈራ', 'Shubbisa'), sortOrder: 70, colorHex: '#D64533', factCount: 0, communityCount: 0 }];
const communities = [{ id: 'com1', slug: 'oromo', translations: { en: { name: 'Oromo' }, am: { name: 'ኦሮሞ' }, om: { name: 'Oromoo' } }, locations: [], categories: [], profile: { status: 'PUBLISHED', isPlaceholder: true }, factCount: 2 }];

function mockLists(overrides = {}) {
  vi.mocked(libraryService.list).mockImplementation(async (resource, params) => {
    if (overrides[resource]) return overrides[resource](params);
    if (resource === 'categories') return page(categories);
    if (resource === 'communities') return page(communities);
    return page([]);
  });
}

describe('cultural library admin', () => {
  it('shows the library section only to staff with content permissions', async () => {
    vi.mocked(authService.restoreSession).mockResolvedValue({ ...storyEditor, permissions: ['dashboard:view'] });
    mockLists();
    renderRoute('/library/communities');
    expect(await screen.findByRole('heading', { name: /don't have access/ })).toBeInTheDocument();
    expect(screen.queryByText('Cultural library')).not.toBeInTheDocument();
  });

  it('lists communities with all three language names and passes search, filter and page to the API', async () => {
    vi.mocked(authService.restoreSession).mockResolvedValue(superAdmin);
    mockLists({ communities: () => page(communities, { total: 45, totalPages: 3 }) });
    renderRoute('/library/communities');
    expect(await screen.findByText('Oromo')).toBeInTheDocument();
    expect(screen.getByText('ኦሮሞ · Oromoo')).toBeInTheDocument();

    await userEvent.type(screen.getByRole('searchbox'), 'ኦሮ');
    await waitFor(() => expect(libraryService.list).toHaveBeenCalledWith('communities', expect.objectContaining({ q: 'ኦሮ', page: '1' })));
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'cat1');
    await waitFor(() => expect(libraryService.list).toHaveBeenCalledWith('communities', expect.objectContaining({ categoryId: 'cat1' })));
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    await waitFor(() => expect(libraryService.list).toHaveBeenCalledWith('communities', expect.objectContaining({ page: '2' })));
  });

  it('validates and creates a fact with text in two languages and a reference', async () => {
    vi.mocked(authService.restoreSession).mockResolvedValue(superAdmin);
    mockLists({ sources: () => page([{ id: 'src1', title: 'UNESCO page', usage: { facts: 0, profiles: 0 } }]) });
    vi.mocked(libraryService.create).mockResolvedValue({ id: 'f1', status: 'DRAFT', translations: {}, sources: [], minAge: 3, maxAge: 10 });
    vi.mocked(libraryService.get).mockResolvedValue({ id: 'f1', status: 'DRAFT', translations: { en: { title: 'Hi', body: 'B' } }, sources: [], minAge: 3, maxAge: 10, categoryId: 'cat1' });
    renderRoute('/library/facts/new');

    await userEvent.click(await screen.findByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Choose a category')).toBeInTheDocument();
    expect(screen.getByRole('alert', { name: '' })).toBeTruthy();
    expect(libraryService.create).not.toHaveBeenCalled();

    await userEvent.selectOptions(screen.getByLabelText('Category'), 'cat1');
    await userEvent.type(screen.getByLabelText('Title (English)'), 'Writing Afaan Oromoo');
    await userEvent.type(screen.getByLabelText('Fact text (English)'), 'Written with Qubee.');
    await userEvent.click(screen.getByRole('tab', { name: /Afaan Oromoo/ }));
    await userEvent.type(screen.getByLabelText('Title (Afaan Oromoo)'), 'Afaan Oromoo barreessuu');
    await userEvent.type(screen.getByLabelText('Fact text (Afaan Oromoo)'), 'Qubeedhaan barreeffama.');
    await userEvent.click(screen.getByRole('button', { name: 'Add reference' }));
    await userEvent.selectOptions(await screen.findByLabelText('Reference 1'), 'src1');
    await userEvent.type(screen.getByLabelText('Citation 1'), 'para 2');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() =>
      expect(libraryService.create).toHaveBeenCalledWith('facts', {
        communityId: null,
        categoryId: 'cat1',
        minAge: 3,
        maxAge: 10,
        translations: { en: { title: 'Writing Afaan Oromoo', body: 'Written with Qubee.' }, om: { title: 'Afaan Oromoo barreessuu', body: 'Qubeedhaan barreeffama.' } },
        sources: [{ sourceId: 'src1', citation: 'para 2' }],
      }),
    );
  });

  it('shows workflow actions that match role and status', async () => {
    const fact = { id: 'f1', status: 'IN_REVIEW', translations: { en: { title: 'Gadaa', body: 'B' } }, sources: [{ sourceId: 's', title: 'x' }], minAge: 3, maxAge: 10, categoryId: 'cat1' };
    vi.mocked(libraryService.get).mockResolvedValue(fact);
    mockLists();

    vi.mocked(authService.restoreSession).mockResolvedValue({ ...storyEditor, permissions: ['dashboard:view', 'content:read', 'content:write'] });
    const editorView = renderRoute('/library/facts/f1');
    expect(await screen.findByText('Waiting for a Cultural Reviewer.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument();
    editorView.unmount();

    vi.mocked(authService.restoreSession).mockResolvedValue(superAdmin);
    const rejected = { ...fact, status: 'DRAFT', reviewNotes: 'Needs a page number' };
    vi.mocked(libraryService.action).mockImplementation(async () => {
      vi.mocked(libraryService.get).mockResolvedValue(rejected);
      return rejected;
    });
    renderRoute('/library/facts/f1');
    const panel = (await screen.findByRole('heading', { name: 'Review and publishing' })).closest('section');
    const send = within(panel).getByRole('button', { name: 'Send back with notes' });
    expect(send).toBeDisabled(); // notes required
    await userEvent.type(within(panel).getByLabelText('Notes for the team'), 'Needs a page number');
    await userEvent.click(send);
    await waitFor(() => expect(libraryService.action).toHaveBeenCalledWith('facts', 'f1', 'reject', 'Needs a page number'));
    expect(await screen.findByText('Needs a page number')).toBeInTheDocument();
  });
});
