import { screen } from '@testing-library/react';
import App from '../App';
import { eventService } from '../services/eventService';
import { adminUser, regularUser, renderWithProviders } from './testUtils';

jest.mock('../services/eventService');

describe('App routing and admin-only interface', () => {
  beforeEach(() => {
    eventService.list.mockResolvedValue([]);
  });

  it('redirects guests to the login page', async () => {
    renderWithProviders(<App />, { route: '/' });

    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });

  it('does not show the admin dashboard to normal users', async () => {
    renderWithProviders(<App />, { route: '/admin', user: regularUser });

    expect(await screen.findByText(/no upcoming events/i)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /admin dashboard/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^admin$/i })).not.toBeInTheDocument();
  });

  it('shows the admin dashboard to administrators', async () => {
    renderWithProviders(<App />, { route: '/admin', user: adminUser });

    expect(await screen.findByRole('heading', { name: /admin dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Admin' })).toBeInTheDocument();
  });

  it('renders a not found page for unknown routes', async () => {
    renderWithProviders(<App />, { route: '/nope', user: regularUser });

    expect(await screen.findByText(/page not found/i)).toBeInTheDocument();
  });
});
