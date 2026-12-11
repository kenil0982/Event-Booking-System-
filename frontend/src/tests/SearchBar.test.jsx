import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchBar from '../components/SearchBar';

describe('SearchBar', () => {
  it('calls onSearch with the trimmed search term', async () => {
    const onSearch = jest.fn();
    render(<SearchBar onSearch={onSearch} />);

    await userEvent.type(screen.getByRole('searchbox', { name: /search events/i }), '  rock  ');
    await userEvent.click(screen.getByRole('button', { name: /search/i }));

    expect(onSearch).toHaveBeenCalledWith('rock');
  });

  it('submits on Enter', async () => {
    const onSearch = jest.fn();
    render(<SearchBar onSearch={onSearch} />);

    await userEvent.type(screen.getByRole('searchbox', { name: /search events/i }), 'jazz{enter}');

    expect(onSearch).toHaveBeenCalledWith('jazz');
  });

  it('shows the initial value', () => {
    render(<SearchBar onSearch={jest.fn()} initialValue="comedy" />);

    expect(screen.getByRole('searchbox', { name: /search events/i })).toHaveValue('comedy');
  });
});
