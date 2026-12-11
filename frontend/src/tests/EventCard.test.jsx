import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EventCard from '../components/EventCard';
import { day, makeEvent, renderWithProviders } from './testUtils';

describe('EventCard', () => {
  it('renders the event details', () => {
    renderWithProviders(<EventCard event={makeEvent({ ticketPrice: 1500, availableSeats: 42 })} />);

    expect(screen.getByRole('heading', { name: 'Rock Concert' })).toBeInTheDocument();
    expect(screen.getByText('Music')).toBeInTheDocument();
    expect(screen.getByText('City Arena')).toBeInTheDocument();
    expect(screen.getByText('₹1,500')).toBeInTheDocument();
    expect(screen.getByText('42 seats left')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /book now/i })).toHaveAttribute('href', '/events/evt-1');
  });

  it('renders the event image when provided', () => {
    renderWithProviders(<EventCard event={makeEvent({ imageUrl: 'https://img.test/a.jpg' })} />);

    expect(screen.getByRole('img', { name: 'Rock Concert' })).toHaveAttribute('src', 'https://img.test/a.jpg');
  });

  it('disables booking for sold-out events', () => {
    renderWithProviders(<EventCard event={makeEvent({ availableSeats: 0 })} />);

    expect(screen.getByText('Sold out')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /book now/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('disables booking for past events', () => {
    renderWithProviders(
      <EventCard event={makeEvent({ dateTime: new Date(Date.now() - day).toISOString() })} />,
    );

    expect(screen.getByText('Event started')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /booking closed/i })).toBeDisabled();
  });

  it('shows a friendly date and labels free events', () => {
    const dateTime = new Date(2030, 0, 8, 10, 0).toISOString();
    renderWithProviders(<EventCard event={makeEvent({ ticketPrice: 0, dateTime })} />);

    expect(screen.getByText('Free')).toBeInTheDocument();
    expect(screen.getByText('Tue, 08 Jan • 10:00 AM')).toBeInTheDocument();
  });

  it('lets the user save an event', async () => {
    renderWithProviders(<EventCard event={makeEvent()} />);

    const save = screen.getByRole('button', { name: /save rock concert/i });
    expect(save).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(save);
    expect(save).toHaveAttribute('aria-pressed', 'true');
  });
});
