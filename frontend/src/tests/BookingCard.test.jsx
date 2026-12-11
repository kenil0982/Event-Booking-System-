import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BookingCard from '../components/BookingCard';
import { makeBooking } from './testUtils';

describe('BookingCard', () => {
  it('renders booking details', () => {
    render(<BookingCard booking={makeBooking()} onCancel={jest.fn()} />);

    expect(screen.getByRole('heading', { name: 'Rock Concert' })).toBeInTheDocument();
    expect(screen.getByText(/bkg-1234/i)).toBeInTheDocument();
    expect(screen.getByText('City Arena')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('₹1,000')).toBeInTheDocument();
    expect(screen.getByText('CONFIRMED')).toBeInTheDocument();
  });

  it('calls onCancel for eligible bookings', async () => {
    const onCancel = jest.fn();
    const booking = makeBooking();
    render(<BookingCard booking={booking} onCancel={onCancel} />);

    await userEvent.click(screen.getByRole('button', { name: /cancel booking/i }));

    expect(onCancel).toHaveBeenCalledWith(booking);
  });

  it('hides the cancel button for ineligible bookings', () => {
    render(<BookingCard booking={makeBooking({ status: 'CANCELLED', canCancel: false })} onCancel={jest.fn()} />);

    expect(screen.getByText('CANCELLED')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
  });
});
