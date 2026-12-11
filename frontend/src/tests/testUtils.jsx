import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';

export const routerFuture = { v7_startTransition: true, v7_relativeSplatPath: true };

export const regularUser = { id: 'u1', name: 'Jane Doe', email: 'jane@example.com', role: 'USER' };
export const adminUser = { id: 'a1', name: 'Admin', email: 'admin@example.com', role: 'ADMIN' };

export function renderWithProviders(ui, { route = '/', path, user = null, extraRoutes = {} } = {}) {
  if (user) {
    localStorage.setItem('etb_auth', JSON.stringify({ token: 'test-token', user }));
  }
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[route]} future={routerFuture}>
        {path ? (
          <Routes>
            <Route path={path} element={ui} />
            {Object.entries(extraRoutes).map(([p, el]) => (
              <Route key={p} path={p} element={el} />
            ))}
            <Route path="*" element={<div>Redirected</div>} />
          </Routes>
        ) : (
          ui
        )}
      </MemoryRouter>
    </AuthProvider>,
  );
}

export const day = 24 * 60 * 60 * 1000;

export function makeEvent(overrides = {}) {
  return {
    id: 'evt-1',
    eventCode: 'MUS-001',
    name: 'Rock Concert',
    venue: 'City Arena',
    category: 'Music',
    dateTime: new Date(Date.now() + 10 * day).toISOString(),
    ticketPrice: 500,
    availableSeats: 50,
    imageUrl: null,
    ...overrides,
  };
}

export function makeBooking(overrides = {}) {
  return {
    id: 'bkg-12345678',
    eventId: 'evt-1',
    tickets: 2,
    ticketPriceAtBooking: 500,
    totalPrice: 1000,
    status: 'CONFIRMED',
    bookingDate: new Date().toISOString(),
    canCancel: true,
    event: {
      id: 'evt-1',
      eventCode: 'MUS-001',
      name: 'Rock Concert',
      venue: 'City Arena',
      category: 'Music',
      dateTime: new Date(Date.now() + 10 * day).toISOString(),
    },
    ...overrides,
  };
}
