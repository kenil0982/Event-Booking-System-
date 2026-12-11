import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLocation } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import { eventService } from '../services/eventService';
import { makeEvent, regularUser, renderWithProviders } from './testUtils';

jest.mock('../services/eventService');

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname + location.search}</div>;
}

describe('HomePage', () => {
  it('renders upcoming events from the API', async () => {
    eventService.list.mockResolvedValue([
      makeEvent({ id: 'a', name: 'Rock Night' }),
      makeEvent({ id: 'b', name: 'Jazz Evening' }),
    ]);

    renderWithProviders(<HomePage />, { user: regularUser });

    expect(await screen.findByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Jazz Evening' })).toBeInTheDocument();
  });

  it('shows an empty state when there are no upcoming events', async () => {
    eventService.list.mockResolvedValue([]);

    renderWithProviders(<HomePage />, { user: regularUser });

    expect(await screen.findByText(/no upcoming events/i)).toBeInTheDocument();
  });

  it('shows an error state when loading fails', async () => {
    eventService.list.mockRejectedValue({ response: { data: { message: 'Server down' } } });

    renderWithProviders(<HomePage />, { user: regularUser });

    expect(await screen.findByRole('alert')).toHaveTextContent('Server down');
  });

  it('navigates to search results when searching', async () => {
    eventService.list.mockResolvedValue([]);

    renderWithProviders(<HomePage />, {
      user: regularUser,
      path: '/',
      extraRoutes: { '/search': <LocationProbe /> },
    });

    await userEvent.type(await screen.findByRole('searchbox', { name: /search events/i }), 'rock');
    await userEvent.click(screen.getByRole('button', { name: /^search$/i }));

    expect(screen.getByTestId('location')).toHaveTextContent('/search?name=rock');
  });

  it('searches by name and category from the hero', async () => {
    eventService.list.mockResolvedValue([]);

    renderWithProviders(<HomePage />, {
      user: regularUser,
      path: '/',
      extraRoutes: { '/search': <LocationProbe /> },
    });

    await userEvent.type(await screen.findByRole('searchbox', { name: /search events/i }), 'rock');
    await userEvent.selectOptions(screen.getByLabelText(/category/i), 'Comedy');
    await userEvent.click(screen.getByRole('button', { name: /^search$/i }));

    expect(screen.getByTestId('location')).toHaveTextContent('/search?name=rock&category=Comedy');
  });

  it('opens a category from the category tiles', async () => {
    eventService.list.mockResolvedValue([]);

    renderWithProviders(<HomePage />, {
      user: regularUser,
      path: '/',
      extraRoutes: { '/search': <LocationProbe /> },
    });

    await userEvent.click(await screen.findByRole('link', { name: 'Music' }));

    expect(screen.getByTestId('location')).toHaveTextContent('/search?category=Music');
  });

  it('filters upcoming events in place with the category tabs', async () => {
    eventService.list.mockResolvedValue([
      makeEvent({ id: 'a', name: 'Rock Night', category: 'Music' }),
      makeEvent({ id: 'b', name: 'Laugh Riot', category: 'Comedy' }),
    ]);

    renderWithProviders(<HomePage />, { user: regularUser });

    await userEvent.click(await screen.findByRole('button', { name: /comedy/i }));

    expect(screen.getByRole('heading', { name: 'Laugh Riot' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Rock Night' })).not.toBeInTheDocument();
  });

  it('shows cities to explore', async () => {
    eventService.list.mockResolvedValue([
      makeEvent({ id: 'a', venue: 'Dome, Mumbai' }),
      makeEvent({ id: 'b', venue: 'Club, Mumbai' }),
    ]);

    renderWithProviders(<HomePage />, { user: regularUser });

    expect(await screen.findByRole('link', { name: /mumbai 2 events/i })).toHaveAttribute('href', '/search?venue=Mumbai');
  });
});
