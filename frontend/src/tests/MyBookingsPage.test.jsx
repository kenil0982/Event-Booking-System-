import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MyBookingsPage from '../pages/MyBookingsPage';
import { bookingService } from '../services/bookingService';
import { makeBooking, regularUser, renderWithProviders } from './testUtils';

jest.mock('../services/bookingService');

describe('MyBookingsPage', () => {
  it('renders the user bookings', async () => {
    bookingService.myBookings.mockResolvedValue([
      makeBooking({ id: 'aaaa1111', event: { ...makeBooking().event, name: 'Show A' } }),
      makeBooking({
        id: 'bbbb2222',
        status: 'CANCELLED',
        canCancel: false,
        event: { ...makeBooking().event, name: 'Show B' },
      }),
    ]);

    renderWithProviders(<MyBookingsPage />, { user: regularUser });

    expect(await screen.findByRole('heading', { name: 'Show A' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Show B' })).toBeInTheDocument();
    expect(screen.getByText('CONFIRMED')).toBeInTheDocument();
    expect(screen.getByText('CANCELLED')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /cancel booking/i })).toHaveLength(1);
  });

  it('shows an empty state', async () => {
    bookingService.myBookings.mockResolvedValue([]);

    renderWithProviders(<MyBookingsPage />, { user: regularUser });

    expect(await screen.findByText(/you have no bookings yet/i)).toBeInTheDocument();
  });

  it('asks for confirmation before cancelling and updates the status', async () => {
    const booking = makeBooking({ id: 'cccc3333' });
    bookingService.myBookings.mockResolvedValue([booking]);
    bookingService.cancel.mockResolvedValue({ ...booking, status: 'CANCELLED', canCancel: false });

    renderWithProviders(<MyBookingsPage />, { user: regularUser });

    await userEvent.click(await screen.findByRole('button', { name: /cancel booking/i }));
    const dialog = screen.getByRole('alertdialog', { name: /cancel this booking/i });
    expect(bookingService.cancel).not.toHaveBeenCalled();

    await userEvent.click(within(dialog).getByRole('button', { name: /yes, cancel/i }));

    expect(bookingService.cancel).toHaveBeenCalledWith('cccc3333');
    expect(await screen.findByText('CANCELLED')).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
  });

  it('does not cancel when the user backs out of the dialog', async () => {
    bookingService.myBookings.mockResolvedValue([makeBooking()]);

    renderWithProviders(<MyBookingsPage />, { user: regularUser });

    await userEvent.click(await screen.findByRole('button', { name: /cancel booking/i }));
    await userEvent.click(screen.getByRole('button', { name: /go back/i }));

    expect(bookingService.cancel).not.toHaveBeenCalled();
    expect(screen.getByText('CONFIRMED')).toBeInTheDocument();
  });

  it('shows an error when cancellation fails', async () => {
    bookingService.myBookings.mockResolvedValue([makeBooking()]);
    bookingService.cancel.mockRejectedValue({
      response: { data: { message: 'Bookings cannot be cancelled after the event has started' } },
    });

    renderWithProviders(<MyBookingsPage />, { user: regularUser });

    await userEvent.click(await screen.findByRole('button', { name: /cancel booking/i }));
    await userEvent.click(screen.getByRole('button', { name: /yes, cancel/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('cannot be cancelled after the event has started');
  });
});
