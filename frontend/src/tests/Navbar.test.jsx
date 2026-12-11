import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { adminUser, regularUser, renderWithProviders } from './testUtils';

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname + location.search}</div>;
}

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

  it('shows category shortcuts to logged-in users', () => {
    renderWithProviders(<Navbar />, { user: regularUser });

    const categories = screen.getByRole('navigation', { name: /categories/i });
    expect(categories).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Comedy' })).toHaveAttribute('href', '/search?category=Comedy');
  });

  it('offers a quick search away from the home page', async () => {
    renderWithProviders(<Navbar />, {
      user: regularUser,
      route: '/bookings',
      path: '/bookings',
      extraRoutes: { '/search': <LocationProbe /> },
    });

    await userEvent.type(screen.getByRole('searchbox', { name: /quick search/i }), 'jazz{enter}');

    expect(screen.getByTestId('location')).toHaveTextContent('/search?name=jazz');
  });

  it('hides the quick search on the home page', () => {
    renderWithProviders(<Navbar />, { user: regularUser, route: '/', path: '/' });

    expect(screen.queryByRole('searchbox', { name: /quick search/i })).not.toBeInTheDocument();
  });
});
