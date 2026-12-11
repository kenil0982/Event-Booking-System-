import { screen } from '@testing-library/react';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import { eventService } from '../services/eventService';
import { adminUser, day, makeEvent, renderWithProviders } from './testUtils';

jest.mock('../services/eventService');

const statValue = (label) => screen.getByText(label).previousSibling;

describe('AdminDashboardPage', () => {
  it('summarises event statistics and lists the next events', async () => {
    eventService.list.mockResolvedValue([
      makeEvent({ id: 'a', name: 'Upcoming A', availableSeats: 40 }),
      makeEvent({ id: 'b', name: 'Sold Out B', availableSeats: 0 }),
      makeEvent({ id: 'c', name: 'Past C', availableSeats: 10, dateTime: new Date(Date.now() - day).toISOString() }),
    ]);

    renderWithProviders(<AdminDashboardPage />, { user: adminUser });

    expect(await screen.findByRole('link', { name: 'Upcoming A' })).toHaveAttribute('href', '/admin/events/a/edit');
    expect(eventService.list).toHaveBeenCalledWith({ includePast: true });
    expect(statValue('Total events')).toHaveTextContent('3');
    expect(statValue('Upcoming events')).toHaveTextContent('2');
    expect(statValue('Sold-out events')).toHaveTextContent('1');
    expect(statValue('Seats available')).toHaveTextContent('40');
    expect(screen.queryByRole('link', { name: 'Past C' })).not.toBeInTheDocument();
    expect(screen.getByText(/welcome back, admin/i)).toBeInTheDocument();
    const breakdown = screen.getByRole('list', { name: /events by category/i });
    expect(breakdown).toHaveTextContent('Music3');
  });

  it('shows an empty schedule message', async () => {
    eventService.list.mockResolvedValue([]);

    renderWithProviders(<AdminDashboardPage />, { user: adminUser });

    expect(await screen.findByText(/no upcoming events scheduled/i)).toBeInTheDocument();
  });
});
