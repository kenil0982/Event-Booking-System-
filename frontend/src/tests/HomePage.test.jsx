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

  it('navigates to search results when applying filters', async () => {
    eventService.list.mockResolvedValue([]);

    renderWithProviders(<HomePage />, {
      user: regularUser,
      path: '/',
      extraRoutes: { '/search': <LocationProbe /> },
    });

    await userEvent.selectOptions(await screen.findByLabelText(/category/i), 'Comedy');
    await userEvent.click(screen.getByRole('button', { name: /apply filters/i }));

    expect(screen.getByTestId('location')).toHaveTextContent('/search?category=Comedy');
  });
});
