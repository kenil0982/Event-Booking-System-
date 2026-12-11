import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import BookingConfirmationPage from '../pages/BookingConfirmationPage';
import { makeBooking, routerFuture } from './testUtils';

function renderAt(state) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/bookings/bk-1/confirmation', state }]} future={routerFuture}>
      <Routes>
        <Route path="/bookings/:id/confirmation" element={<BookingConfirmationPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('BookingConfirmationPage', () => {
  it('displays the booking confirmation details', () => {
    renderAt({ booking: makeBooking({ id: 'abcdef12-3456', tickets: 2, totalPrice: 1000 }) });

    expect(screen.getByRole('heading', { name: /booking confirmed/i })).toBeInTheDocument();
    expect(screen.getByText('ABCDEF12')).toBeInTheDocument();
    expect(screen.getByText('Rock Concert')).toBeInTheDocument();
    expect(screen.getByText('₹1,000')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view my bookings/i })).toHaveAttribute('href', '/bookings');
  });

  it('falls back gracefully without booking state', () => {
    renderAt(undefined);

    expect(screen.getByText(/booking details are no longer available/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view my bookings/i })).toBeInTheDocument();
  });
});
