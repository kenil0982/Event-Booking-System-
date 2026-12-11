import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BookingModal from '../components/BookingModal';
import { makeEvent } from './testUtils';

describe('BookingModal', () => {
  it('starts with one ticket and shows the total', () => {
    render(<BookingModal event={makeEvent()} onConfirm={jest.fn()} onClose={jest.fn()} />);

    expect(screen.getByRole('dialog', { name: /book tickets/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/number of tickets/i)).toHaveValue(1);
    expect(screen.getByTestId('booking-total')).toHaveTextContent('₹500');
  });

  it('updates the total when the quantity changes', async () => {
    render(<BookingModal event={makeEvent()} onConfirm={jest.fn()} onClose={jest.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: /increase/i }));

    expect(screen.getByLabelText(/number of tickets/i)).toHaveValue(2);
    expect(screen.getByTestId('booking-total')).toHaveTextContent('₹1,000');
  });

  it('does not go below one ticket', async () => {
    render(<BookingModal event={makeEvent()} onConfirm={jest.fn()} onClose={jest.fn()} />);

    expect(screen.getByRole('button', { name: /decrease/i })).toBeDisabled();
  });

  it('does not exceed available seats', async () => {
    render(<BookingModal event={makeEvent({ availableSeats: 2 })} onConfirm={jest.fn()} onClose={jest.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: /increase/i }));

    expect(screen.getByLabelText(/number of tickets/i)).toHaveValue(2);
    expect(screen.getByRole('button', { name: /increase/i })).toBeDisabled();
  });

  it('validates a typed quantity', async () => {
    const onConfirm = jest.fn();
    render(<BookingModal event={makeEvent({ availableSeats: 5 })} onConfirm={onConfirm} onClose={jest.fn()} />);

    const input = screen.getByLabelText(/number of tickets/i);
    await userEvent.clear(input);
    await userEvent.type(input, '9');
    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(screen.getByText(/only 5 seats are available/i)).toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('confirms the booking with the selected quantity', async () => {
    const onConfirm = jest.fn();
    render(<BookingModal event={makeEvent()} onConfirm={onConfirm} onClose={jest.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: /increase/i }));
    await userEvent.click(screen.getByRole('button', { name: /increase/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(onConfirm).toHaveBeenCalledWith(3);
  });

  it('closes on cancel', async () => {
    const onClose = jest.fn();
    render(<BookingModal event={makeEvent()} onConfirm={jest.fn()} onClose={onClose} />);

    await userEvent.click(screen.getByRole('button', { name: /^cancel$/i }));

    expect(onClose).toHaveBeenCalled();
  });

  it('shows a server error', () => {
    render(
      <BookingModal event={makeEvent()} onConfirm={jest.fn()} onClose={jest.fn()} error="Only 1 seat is available" />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Only 1 seat is available');
  });
});
