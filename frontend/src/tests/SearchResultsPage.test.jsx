import { screen } from '@testing-library/react';
import SearchResultsPage from '../pages/SearchResultsPage';
import { eventService } from '../services/eventService';
import { makeEvent, regularUser, renderWithProviders } from './testUtils';

jest.mock('../services/eventService');

describe('SearchResultsPage', () => {
  it('searches using the URL query parameters and shows results', async () => {
    eventService.search.mockResolvedValue([makeEvent({ name: 'Rock Fest' })]);

    renderWithProviders(<SearchResultsPage />, {
      user: regularUser,
      route: '/search?name=rock&category=Music&maxPrice=1000',
      path: '/search',
    });

    expect(await screen.findByRole('heading', { name: 'Rock Fest' })).toBeInTheDocument();
    expect(eventService.search).toHaveBeenCalledWith({ name: 'rock', category: 'Music', maxPrice: '1000' });
    expect(screen.getByText(/1 event found/i)).toBeInTheDocument();
  });

  it('shows an appropriate message for empty results', async () => {
    eventService.search.mockResolvedValue([]);

    renderWithProviders(<SearchResultsPage />, {
      user: regularUser,
      route: '/search?name=zzz',
      path: '/search',
    });

    expect(await screen.findByText(/no events match your search/i)).toBeInTheDocument();
  });

  it('shows validation errors returned by the API', async () => {
    eventService.search.mockRejectedValue({
      response: { data: { message: 'Validation failed', errors: [{ message: 'End date must be after start date' }] } },
    });

    renderWithProviders(<SearchResultsPage />, {
      user: regularUser,
      route: '/search?startDate=2030-02-01&endDate=2030-01-01',
      path: '/search',
    });

    expect(await screen.findByRole('alert')).toHaveTextContent('End date must be after start date');
  });
});
