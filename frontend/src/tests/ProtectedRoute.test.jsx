import { screen } from '@testing-library/react';
import ProtectedRoute from '../components/ProtectedRoute';
import { adminUser, regularUser, renderWithProviders } from './testUtils';

const AdminContent = () => <div>Admin area</div>;

describe('ProtectedRoute', () => {
  it('redirects guests away from protected pages', () => {
    renderWithProviders(
      <ProtectedRoute>
        <AdminContent />
      </ProtectedRoute>,
      { route: '/admin', path: '/admin' },
    );

    expect(screen.queryByText('Admin area')).not.toBeInTheDocument();
    expect(screen.getByText('Redirected')).toBeInTheDocument();
  });

  it('blocks normal users from admin-only pages', () => {
    renderWithProviders(
      <ProtectedRoute adminOnly>
        <AdminContent />
      </ProtectedRoute>,
      { route: '/admin', path: '/admin', user: regularUser },
    );

    expect(screen.queryByText('Admin area')).not.toBeInTheDocument();
  });

  it('allows admins into admin-only pages', () => {
    renderWithProviders(
      <ProtectedRoute adminOnly>
        <AdminContent />
      </ProtectedRoute>,
      { route: '/admin', path: '/admin', user: adminUser },
    );

    expect(screen.getByText('Admin area')).toBeInTheDocument();
  });
});
