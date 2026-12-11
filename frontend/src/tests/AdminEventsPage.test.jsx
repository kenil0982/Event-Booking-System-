import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminEventsPage from '../pages/admin/AdminEventsPage';
import { eventService } from '../services/eventService';
import { adminUser, makeEvent, renderWithProviders } from './testUtils';

jest.mock('../services/eventService');

describe('AdminEventsPage', () => {
  beforeEach(() => {
    eventService.list.mockResolvedValue([
      makeEvent({ id: 'e1', name: 'Event One', availableSeats: 100 }),
      makeEvent({ id: 'e2', name: 'Event Two' }),
    ]);
  });

  it('lists all events including past ones', async () => {
    renderWithProviders(<AdminEventsPage />, { user: adminUser });

    expect(await screen.findByText('Event One')).toBeInTheDocument();
    expect(eventService.list).toHaveBeenCalledWith({ includePast: true });
    expect(screen.getAllByRole('link', { name: /edit/i })[0]).toHaveAttribute('href', '/admin/events/e1/edit');
  });

  it('deletes an event after confirmation', async () => {
    eventService.remove.mockResolvedValue();
    renderWithProviders(<AdminEventsPage />, { user: adminUser });

    const row = (await screen.findByText('Event One')).closest('tr');
    await userEvent.click(within(row).getByRole('button', { name: /delete/i }));
    expect(eventService.remove).not.toHaveBeenCalled();
    await userEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: /delete event/i }));

    expect(eventService.remove).toHaveBeenCalledWith('e1');
    expect(await screen.findByRole('status')).toHaveTextContent(/deleted/i);
    expect(screen.queryByText('Event One')).not.toBeInTheDocument();
  });

  it('shows an error when deletion is blocked by booking history', async () => {
    eventService.remove.mockRejectedValue({
      response: { data: { message: 'This event has booking history and cannot be deleted' } },
    });
    renderWithProviders(<AdminEventsPage />, { user: adminUser });

    const row = (await screen.findByText('Event One')).closest('tr');
    await userEvent.click(within(row).getByRole('button', { name: /delete/i }));
    await userEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: /delete event/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/booking history/i);
    expect(screen.getByText('Event One')).toBeInTheDocument();
  });

  it('adds seats to an event', async () => {
    eventService.addSeats.mockResolvedValue(makeEvent({ id: 'e1', name: 'Event One', availableSeats: 150 }));
    renderWithProviders(<AdminEventsPage />, { user: adminUser });

    const row = (await screen.findByText('Event One')).closest('tr');
    await userEvent.type(within(row).getByLabelText(/seats to add/i), '50');
    await userEvent.click(within(row).getByRole('button', { name: /add seats/i }));

    expect(eventService.addSeats).toHaveBeenCalledWith('e1', 50);
    expect(await within(row).findByText('150')).toBeInTheDocument();
  });
});
