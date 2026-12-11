import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLocation } from 'react-router-dom';
import AdminCreateEventPage from '../pages/admin/AdminCreateEventPage';
import AdminEditEventPage from '../pages/admin/AdminEditEventPage';
import { eventService } from '../services/eventService';
import { adminUser, makeEvent, renderWithProviders } from './testUtils';

jest.mock('../services/eventService');

function EventsProbe() {
  return <p>{useLocation().state?.message}</p>;
}

async function fillForm() {
  await userEvent.type(screen.getByLabelText(/event code/i), 'ART-010');
  await userEvent.type(screen.getByLabelText(/event name/i), 'Sculpture Week');
  await userEvent.type(screen.getByLabelText(/venue/i), 'City Gallery');
  await userEvent.type(screen.getByLabelText(/category/i), 'Art');
  await userEvent.type(screen.getByLabelText(/date and time/i), '2030-05-01T18:30');
  await userEvent.type(screen.getByLabelText(/ticket price/i), '300');
  await userEvent.type(screen.getByLabelText(/available seats/i), '80');
}

describe('AdminCreateEventPage', () => {
  const renderPage = () =>
    renderWithProviders(<AdminCreateEventPage />, {
      user: adminUser,
      route: '/admin/events/new',
      path: '/admin/events/new',
      extraRoutes: { '/admin/events': <EventsProbe /> },
    });

  it('creates an event and returns to event management', async () => {
    eventService.create.mockResolvedValue(makeEvent({ name: 'Sculpture Week' }));
    renderPage();

    await fillForm();
    await userEvent.click(screen.getByRole('button', { name: /create event/i }));

    expect(eventService.create).toHaveBeenCalledWith(
      expect.objectContaining({ eventCode: 'ART-010', name: 'Sculpture Week', ticketPrice: 300, availableSeats: 80 }),
    );
    expect(await screen.findByText('"Sculpture Week" was created.')).toBeInTheDocument();
  });

  it('shows duplicate event code errors from the API', async () => {
    eventService.create.mockRejectedValue({ response: { data: { message: 'Event code already exists' } } });
    renderPage();

    await fillForm();
    await userEvent.click(screen.getByRole('button', { name: /create event/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Event code already exists');
  });
});

describe('AdminEditEventPage', () => {
  const renderPage = () =>
    renderWithProviders(<AdminEditEventPage />, {
      user: adminUser,
      route: '/admin/events/evt-1/edit',
      path: '/admin/events/:id/edit',
      extraRoutes: { '/admin/events': <EventsProbe /> },
    });

  it('prefills the form and saves changes', async () => {
    eventService.get.mockResolvedValue(makeEvent({ name: 'Rock Concert' }));
    eventService.update.mockResolvedValue(makeEvent({ name: 'Rock Concert Live' }));
    renderPage();

    const name = await screen.findByLabelText(/event name/i);
    expect(name).toHaveValue('Rock Concert');
    await userEvent.type(name, ' Live');
    await userEvent.click(screen.getByRole('button', { name: /save changes/i }));

    expect(eventService.get).toHaveBeenCalledWith('evt-1');
    expect(eventService.update).toHaveBeenCalledWith('evt-1', expect.objectContaining({ name: 'Rock Concert Live' }));
    expect(await screen.findByText('"Rock Concert Live" was updated.')).toBeInTheDocument();
  });

  it('shows update errors', async () => {
    eventService.get.mockResolvedValue(makeEvent());
    eventService.update.mockRejectedValue({ response: { data: { message: 'Event code already exists' } } });
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: /save changes/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Event code already exists');
  });

  it('shows an error when the event cannot be loaded', async () => {
    eventService.get.mockRejectedValue({ response: { data: { message: 'Event not found' } } });
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('Event not found');
  });
});
