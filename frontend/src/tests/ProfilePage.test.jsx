import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProfilePage from '../pages/ProfilePage';
import { authService } from '../services/authService';
import { regularUser, renderWithProviders } from './testUtils';

jest.mock('../services/authService');

describe('ProfilePage', () => {
  it('shows the profile returned by the API', async () => {
    authService.me.mockResolvedValue({ ...regularUser, createdAt: '2026-01-15T10:00:00.000Z' });

    renderWithProviders(<ProfilePage />, { user: regularUser });

    expect(await screen.findByText('15 Jan 2026')).toBeInTheDocument();
    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();
    expect(screen.getByText('USER')).toBeInTheDocument();
  });

  it('falls back to the stored user and shows an error when loading fails', async () => {
    authService.me.mockRejectedValue({ response: { data: { message: 'Server down' } } });

    renderWithProviders(<ProfilePage />, { user: regularUser });

    expect(await screen.findByRole('alert')).toHaveTextContent('Server down');
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();
  });

  it('logs the user out', async () => {
    authService.me.mockResolvedValue(regularUser);

    renderWithProviders(<ProfilePage />, { user: regularUser });

    await userEvent.click(await screen.findByRole('button', { name: /log out/i }));

    expect(localStorage.getItem('etb_auth')).toBeNull();
  });
});
