import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FilterPanel from '../components/FilterPanel';

describe('FilterPanel', () => {
  it('applies only the filled-in filters', async () => {
    const onApply = jest.fn();
    render(<FilterPanel onApply={onApply} onReset={jest.fn()} />);

    await userEvent.selectOptions(screen.getByLabelText(/category/i), 'Music');
    await userEvent.type(screen.getByLabelText(/venue/i), 'Arena');
    await userEvent.type(screen.getByLabelText(/min price/i), '100');
    await userEvent.type(screen.getByLabelText(/max price/i), '1000');
    await userEvent.click(screen.getByRole('button', { name: /apply filters/i }));

    expect(onApply).toHaveBeenCalledWith({
      category: 'Music',
      venue: 'Arena',
      minPrice: '100',
      maxPrice: '1000',
    });
  });

  it('applies a date range', async () => {
    const onApply = jest.fn();
    render(<FilterPanel onApply={onApply} onReset={jest.fn()} />);

    await userEvent.type(screen.getByLabelText(/from date/i), '2030-01-01');
    await userEvent.type(screen.getByLabelText(/to date/i), '2030-01-31');
    await userEvent.click(screen.getByRole('button', { name: /apply filters/i }));

    expect(onApply).toHaveBeenCalledWith({ startDate: '2030-01-01', endDate: '2030-01-31' });
  });

  it('blocks invalid price ranges with a clear message', async () => {
    const onApply = jest.fn();
    render(<FilterPanel onApply={onApply} onReset={jest.fn()} />);

    await userEvent.type(screen.getByLabelText(/min price/i), '500');
    await userEvent.type(screen.getByLabelText(/max price/i), '100');
    await userEvent.click(screen.getByRole('button', { name: /apply filters/i }));

    expect(screen.getByText('Max price must be greater than or equal to min price')).toBeInTheDocument();
    expect(onApply).not.toHaveBeenCalled();
  });

  it('blocks invalid date ranges', async () => {
    const onApply = jest.fn();
    render(<FilterPanel onApply={onApply} onReset={jest.fn()} />);

    await userEvent.type(screen.getByLabelText(/from date/i), '2030-02-01');
    await userEvent.type(screen.getByLabelText(/to date/i), '2030-01-01');
    await userEvent.click(screen.getByRole('button', { name: /apply filters/i }));

    expect(screen.getByText('End date must be on or after the start date')).toBeInTheDocument();
    expect(onApply).not.toHaveBeenCalled();
  });

  it('prefills and resets filters', async () => {
    const onReset = jest.fn();
    render(<FilterPanel initialFilters={{ venue: 'Hall' }} onApply={jest.fn()} onReset={onReset} />);

    expect(screen.getByLabelText(/venue/i)).toHaveValue('Hall');
    await userEvent.click(screen.getByRole('button', { name: /reset/i }));

    expect(screen.getByLabelText(/venue/i)).toHaveValue('');
    expect(onReset).toHaveBeenCalled();
  });
});
