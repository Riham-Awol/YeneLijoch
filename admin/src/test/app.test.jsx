import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderRoute } from './renderWithProviders.jsx';
import * as healthService from '../services/healthService.js';

vi.mock('../services/healthService.js', () => ({ getHealth: vi.fn() }));

const healthy = {
  status: 'ok', service: 'little-ethiopia-api', version: '0.2.0', environment: 'test',
  uptimeSeconds: 5, timestamp: new Date().toISOString(), checks: { database: { status: 'up', latencyMs: 3 } },
};

describe('admin shell', () => {

  it('renders the layout and live API status on the dashboard', async () => {
    vi.mocked(healthService.getHealth).mockResolvedValue(healthy);
    renderRoute('/');
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(await screen.findByText('Online')).toBeInTheDocument();
    expect(screen.getByText(/Connected · 3 ms/)).toBeInTheDocument();
  });

  it('shows a clear error when the API cannot be reached', async () => {
    vi.mocked(healthService.getHealth).mockImplementation(async () => { throw Object.assign(new Error('Network Error'), { code: 'ERR_NETWORK' }); });
    renderRoute('/');
    expect(await screen.findByRole('alert', {}, { timeout: 4000 })).toHaveTextContent(/Cannot reach the Little Ethiopia API/);
  });

  it('renders the not-found page for unknown routes', () => {
    vi.mocked(healthService.getHealth).mockResolvedValue(healthy);
    renderRoute('/missing-page');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to dashboard' })).toHaveAttribute('href', '/');
  });
});
