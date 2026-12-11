import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLocation } from 'react-router-dom';
import EventDetailsPage from '../pages/EventDetailsPage';
import { bookingService } from '../services/bookingService';
import { eventService } from '../services/eventService';
import { day, makeBooking, makeEvent, regularUser, renderWithProviders } from './testUtils';

jest.mock('../services/eventService');
jest.mock('../services/bookingService');

function ConfirmationProbe() {
  const { state, pathname } = useLocation();
  return (
    <div>
      <p>{pathname}</p>
      <p>Confirmed {state?.booking?.tickets} tickets</p>
    </div>
  );
}

const renderPage = () =>
  renderWithProviders(<EventDetailsPage />, {
    user: regularUser,
    route: '/events/evt-1',
    path: '/events/:id',
    extraRoutes: { '/bookings/:id/confirmation': <ConfirmationProbe /> },
  });

describe('EventDetailsPage', () => {
  it('shows event details', async () => {
    eventService.get.mockResolvedValue(makeEvent({ name: 'Rock Concert', ticketPrice: 750 }));

    renderPage();

    expect(await screen.findByRole('heading', { name: 'Rock Concert', level: 1 })).toBeInTheDocument();
    expect(eventService.get).toHaveBeenCalledWith('evt-1');
    expect(screen.getByText('₹750')).toBeInTheDocument();
  });

  it('disables the booking button for sold-out events', async () => {
    eventService.get.mockResolvedValue(makeEvent({ availableSeats: 0 }));

    renderPage();

    expect(await screen.findByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('disables the booking button for past events', async () => {
    eventService.get.mockResolvedValue(makeEvent({ dateTime: new Date(Date.now() - day).toISOString() }));

    renderPage();

    expect(await screen.findByRole('button', { name: /booking closed/i })).toBeDisabled();
  });

  it('books tickets and shows the confirmation', async () => {
    eventService.get.mockResolvedValue(makeEvent({ ticketPrice: 500 }));
    bookingService.book.mockResolvedValue(makeBooking({ id: 'bk-1', tickets: 2, totalPrice: 1000 }));

    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: /book now/i }));
    await userEvent.click(screen.getByRole('button', { name: /increase/i }));
    expect(screen.getByTestId('booking-total')).toHaveTextContent('₹1,000');
    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(bookingService.book).toHaveBeenCalledWith('evt-1', 2);
    expect(await screen.findByText('/bookings/bk-1/confirmation')).toBeInTheDocument();
    expect(screen.getByText('Confirmed 2 tickets')).toBeInTheDocument();
  });

  it('shows booking errors inside the modal', async () => {
    eventService.get.mockResolvedValue(makeEvent());
    bookingService.book.mockRejectedValue({ response: { data: { message: 'Only 1 seat is available' } } });

    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: /book now/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Only 1 seat is available');
  });

  it('shows a not found error', async () => {
    eventService.get.mockRejectedValue({ response: { status: 404, data: { message: 'Event not found' } } });

    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('Event not found');
  });
});
