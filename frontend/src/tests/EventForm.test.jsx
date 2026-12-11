import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EventForm from '../components/EventForm';

const future = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
const pad = (n) => String(n).padStart(2, '0');
const localValue = `${future.getFullYear()}-${pad(future.getMonth() + 1)}-${pad(future.getDate())}T19:00`;

describe('EventForm', () => {
  it('shows validation errors for missing fields', async () => {
    const onSubmit = jest.fn();
    render(<EventForm onSubmit={onSubmit} submitLabel="Create event" />);

    await userEvent.click(screen.getByRole('button', { name: /create event/i }));

    expect(screen.getByText('Event code is required')).toBeInTheDocument();
    expect(screen.getByText('Event name is required')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits typed values converted to API types', async () => {
    const onSubmit = jest.fn();
    render(<EventForm onSubmit={onSubmit} submitLabel="Create event" />);

    await userEvent.type(screen.getByLabelText(/event code/i), 'MUS-9');
    await userEvent.type(screen.getByLabelText(/event name/i), 'Gala');
    await userEvent.type(screen.getByLabelText(/venue/i), 'Hall');
    await userEvent.type(screen.getByLabelText(/category/i), 'Music');
    await userEvent.type(screen.getByLabelText(/date and time/i), localValue);
    await userEvent.type(screen.getByLabelText(/ticket price/i), '750');
    await userEvent.type(screen.getByLabelText(/available seats/i), '120');
    await userEvent.click(screen.getByRole('button', { name: /create event/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      eventCode: 'MUS-9',
      name: 'Gala',
      venue: 'Hall',
      category: 'Music',
      dateTime: new Date(localValue).toISOString(),
      ticketPrice: 750,
      availableSeats: 120,
      imageUrl: null,
    });
  });

  it('prefills initial values for editing', () => {
    render(
      <EventForm
        submitLabel="Save changes"
        onSubmit={jest.fn()}
        initialValues={{
          eventCode: 'X-1',
          name: 'Existing',
          venue: 'V',
          category: 'Music',
          dateTime: future.toISOString(),
          ticketPrice: 300,
          availableSeats: 10,
        }}
      />,
    );

    expect(screen.getByLabelText(/event name/i)).toHaveValue('Existing');
    expect(screen.getByLabelText(/ticket price/i)).toHaveValue(300);
  });
});
