import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Navbar from '../components/Navbar';
import { adminUser, regularUser, renderWithProviders } from './testUtils';

describe('Navbar', () => {
  it('shows login and register links to guests', () => {
    renderWithProviders(<Navbar />);

    expect(screen.getByRole('link', { name: /log in/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /register/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument();
  });

  it('hides the admin link from normal users', () => {
    renderWithProviders(<Navbar />, { user: regularUser });

    expect(screen.getByRole('link', { name: /my bookings/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument();
  });

  it('shows the admin link to administrators', () => {
    renderWithProviders(<Navbar />, { user: adminUser });

    expect(screen.getByRole('link', { name: /admin/i })).toHaveAttribute('href', '/admin');
  });

  it('logs the user out', async () => {
    renderWithProviders(<Navbar />, { user: regularUser });

    await userEvent.click(screen.getByRole('button', { name: /log out/i }));

    expect(screen.getByRole('link', { name: /log in/i })).toBeInTheDocument();
    expect(localStorage.getItem('etb_auth')).toBeNull();
  });
});
