import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderRoute, superAdmin, storyEditor } from './renderWithProviders.jsx';
import * as healthService from '../services/healthService.js';
import * as authService from '../services/authService.js';
import * as usersService from '../services/adminUsersService.js';

vi.mock('../services/healthService.js', () => ({ getHealth: vi.fn() }));
vi.mock('../services/authService.js', () => ({ login: vi.fn(), restoreSession: vi.fn(), logout: vi.fn() }));
vi.mock('../services/adminUsersService.js', () => ({ listAdminUsers: vi.fn(), listRoles: vi.fn(), createAdminUser: vi.fn(), updateAdminUser: vi.fn() }));

const healthy = { status: 'ok', service: 'little-ethiopia-api', version: '0.3.0', environment: 'test', uptimeSeconds: 5, timestamp: new Date().toISOString(), checks: { database: { status: 'up', latencyMs: 3 } } };
const apiError = (status, message, details) => Object.assign(new Error(message), { response: { status, data: { error: { code: 'X', message, details } } } });

function signedInAs(admin) {
  vi.mocked(authService.restoreSession).mockResolvedValue(admin);
  vi.mocked(healthService.getHealth).mockResolvedValue(healthy);
}
function signedOut() {
  vi.mocked(authService.restoreSession).mockImplementation(async () => { throw apiError(401, 'Please sign in'); });
}

describe('authentication', () => {
  it('sends signed-out visitors to the staff login page', async () => {
    signedOut();
    renderRoute('/team');
    expect(await screen.findByRole('heading', { name: 'Staff sign in' })).toBeInTheDocument();
  });

  it('validates the login form before calling the API', async () => {
    signedOut();
    renderRoute('/login');
    await userEvent.click(await screen.findByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(authService.login).not.toHaveBeenCalled();
  });

  it('shows the API error when credentials are wrong', async () => {
    signedOut();
    vi.mocked(authService.login).mockImplementation(async () => { throw apiError(401, 'Email or password is incorrect'); });
    renderRoute('/login');
    await userEvent.type(await screen.findByLabelText('Email'), 'x@example.test');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong-password');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect');
  });

  it('signs in and returns to the page that was requested', async () => {
    signedOut();
    vi.mocked(healthService.getHealth).mockResolvedValue(healthy);
    vi.mocked(usersService.listAdminUsers).mockResolvedValue([superAdmin]);
    vi.mocked(authService.login).mockResolvedValue(superAdmin);
    const { router } = renderRoute('/team');
    await userEvent.type(await screen.findByLabelText('Email'), superAdmin.email);
    await userEvent.type(screen.getByLabelText('Password'), 'StaffPassword123');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('heading', { name: 'Team' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/team');
    expect(authService.login).toHaveBeenCalledWith({ email: superAdmin.email, password: 'StaffPassword123' });
  });

  it('signs out', async () => {
    signedInAs(superAdmin);
    vi.mocked(authService.logout).mockResolvedValue();
    renderRoute('/');
    await userEvent.click(await screen.findByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('heading', { name: 'Staff sign in' })).toBeInTheDocument();
    expect(authService.logout).toHaveBeenCalled();
  });
});

describe('dashboard and layout', () => {
  it('restores the session and shows live API status', async () => {
    signedInAs(superAdmin);
    renderRoute('/');
    expect(await screen.findByRole('heading', { name: 'Selam, Tigist' })).toBeInTheDocument();
    expect(await screen.findByText('Online')).toBeInTheDocument();
    expect(screen.getByText(/Connected · 3 ms/)).toBeInTheDocument();
    expect(screen.getAllByText('Super Administrator').length).toBeGreaterThan(0);
  });

  it('shows a clear error when the API cannot be reached', async () => {
    signedInAs(superAdmin);
    vi.mocked(healthService.getHealth).mockImplementation(async () => { throw new Error('Network Error'); });
    renderRoute('/');
    expect(await screen.findByRole('alert', {}, { timeout: 4000 })).toHaveTextContent(/Cannot reach the Little Ethiopia API/);
  });

  it('renders the not-found page for unknown routes', async () => {
    signedInAs(superAdmin);
    renderRoute('/missing-page');
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});

describe('role-based access in the UI', () => {
  it('hides Team from a Story Editor and blocks the URL', async () => {
    signedInAs(storyEditor);
    renderRoute('/team');
    expect(await screen.findByRole('heading', { name: /don't have access/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Team' })).not.toBeInTheDocument();
    expect(usersService.listAdminUsers).not.toHaveBeenCalled();
  });

  it('lets a Super Administrator create staff and change roles', async () => {
    signedInAs(superAdmin);
    vi.mocked(usersService.listAdminUsers).mockResolvedValue([superAdmin, storyEditor]);
    vi.mocked(usersService.createAdminUser).mockResolvedValue({ ...storyEditor, id: 'new' });
    vi.mocked(usersService.updateAdminUser).mockResolvedValue({ ...storyEditor, role: 'EDUCATOR' });
    renderRoute('/team');

    expect(await screen.findByText('bekele@example.test')).toBeInTheDocument();
    // cannot edit yourself
    expect(screen.queryByLabelText('Role for Tigist Alemu')).not.toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText('Role for Bekele Tadesse'), 'EDUCATOR');
    await waitFor(() => expect(usersService.updateAdminUser).toHaveBeenCalledWith('a2', { role: 'EDUCATOR' }));

    await userEvent.click(screen.getByRole('button', { name: 'Add staff member' }));
    await userEvent.type(screen.getByLabelText('Full name'), 'Lensa Gudina');
    await userEvent.type(screen.getAllByLabelText('Email')[0], 'lensa@example.test');
    await userEvent.selectOptions(screen.getByLabelText('Role'), 'LANGUAGE_REVIEWER');
    await userEvent.type(screen.getByLabelText('Initial password'), 'short');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('At least 12 characters')).toBeInTheDocument();
    expect(usersService.createAdminUser).not.toHaveBeenCalled();

    await userEvent.clear(screen.getByLabelText('Initial password'));
    await userEvent.type(screen.getByLabelText('Initial password'), 'ReviewerPass2026');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    await waitFor(() => expect(usersService.createAdminUser).toHaveBeenCalledWith({ fullName: 'Lensa Gudina', email: 'lensa@example.test', role: 'LANGUAGE_REVIEWER', password: 'ReviewerPass2026' }));
  });

  it('shows server field errors from the API on the form', async () => {
    signedInAs(superAdmin);
    vi.mocked(usersService.listAdminUsers).mockResolvedValue([superAdmin]);
    vi.mocked(usersService.createAdminUser).mockImplementation(async () => { throw apiError(409, 'exists', [{ field: 'email', message: 'Email is already registered' }]); });
    renderRoute('/team');
    await userEvent.click(await screen.findByRole('button', { name: 'Add staff member' }));
    await userEvent.type(screen.getByLabelText('Full name'), 'Dup User');
    await userEvent.type(screen.getAllByLabelText('Email')[0], 'dup@example.test');
    await userEvent.type(screen.getByLabelText('Initial password'), 'DupPassword2026');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Email is already registered')).toBeInTheDocument();
  });
});
