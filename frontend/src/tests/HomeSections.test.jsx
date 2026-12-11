import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CategoryTabs from '../components/CategoryTabs';
import CategoryTiles from '../components/CategoryTiles';
import CityCards from '../components/CityCards';
import HeroSearch from '../components/HeroSearch';
import { renderWithProviders } from './testUtils';

describe('HeroSearch', () => {
  it('submits the search term and category', async () => {
    const onSearch = jest.fn();
    renderWithProviders(<HeroSearch onSearch={onSearch} />);

    await userEvent.type(screen.getByRole('searchbox', { name: /search events/i }), '  jazz ');
    await userEvent.selectOptions(screen.getByLabelText(/category/i), 'Music');
    await userEvent.click(screen.getByRole('button', { name: /^search$/i }));

    expect(onSearch).toHaveBeenCalledWith({ name: 'jazz', category: 'Music' });
  });

  it('omits empty values', async () => {
    const onSearch = jest.fn();
    renderWithProviders(<HeroSearch onSearch={onSearch} />);

    await userEvent.click(screen.getByRole('button', { name: /^search$/i }));

    expect(onSearch).toHaveBeenCalledWith({});
  });
});

describe('CategoryTiles', () => {
  it('links every category to its search results', () => {
    renderWithProviders(<CategoryTiles categories={['Music', 'Comedy']} />);

    expect(screen.getByRole('link', { name: 'Music' })).toHaveAttribute('href', '/search?category=Music');
    expect(screen.getByRole('link', { name: 'Comedy' })).toHaveAttribute('href', '/search?category=Comedy');
    expect(screen.getByRole('link', { name: /view all categories/i })).toHaveAttribute('href', '/search');
  });
});

describe('CategoryTabs', () => {
  it('marks the active tab and reports changes', async () => {
    const onChange = jest.fn();
    renderWithProviders(<CategoryTabs categories={['Music', 'Food']} active="" onChange={onChange} />);

    expect(screen.getByRole('button', { name: /all events/i })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /food/i })).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(screen.getByRole('button', { name: /food/i }));
    expect(onChange).toHaveBeenCalledWith('Food');

    await userEvent.click(screen.getByRole('button', { name: /all events/i }));
    expect(onChange).toHaveBeenLastCalledWith('');
  });
});

describe('CityCards', () => {
  it('shows cities with event counts linking to venue search', () => {
    renderWithProviders(
      <CityCards events={[{ venue: 'A, Mumbai' }, { venue: 'B, Mumbai' }, { venue: 'C, Pune' }]} />,
    );

    expect(screen.getByRole('link', { name: /mumbai 2 events/i })).toHaveAttribute('href', '/search?venue=Mumbai');
    expect(screen.getByRole('link', { name: /pune 1 event$/i })).toHaveAttribute('href', '/search?venue=Pune');
    expect(screen.getByRole('link', { name: /search all events/i })).toHaveAttribute('href', '/search');
  });

  it('renders nothing without events', () => {
    const { container } = renderWithProviders(<CityCards events={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
