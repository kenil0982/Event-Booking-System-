import { formatCurrency, formatDateTime, getEventAvailability } from '../utils/format';
import {
  validateEventForm,
  validateFilters,
  validateLogin,
  validateRegistration,
} from '../utils/validation';

const day = 24 * 60 * 60 * 1000;

describe('formatCurrency', () => {
  it('formats amounts in Indian rupees', () => {
    expect(formatCurrency(1000)).toBe('₹1,000');
    expect(formatCurrency(199.5)).toBe('₹199.50');
  });
});

describe('formatDateTime', () => {
  it('returns a readable date string', () => {
    expect(formatDateTime('2030-01-15T14:30:00.000Z')).toMatch(/2030/);
  });
});

describe('getEventAvailability', () => {
  it('marks future events with seats as bookable', () => {
    const result = getEventAvailability({
      availableSeats: 5,
      dateTime: new Date(Date.now() + day).toISOString(),
    });
    expect(result).toEqual({ isSoldOut: false, hasStarted: false, isBookable: true, label: '5 seats left' });
  });

  it('marks events with no seats as sold out', () => {
    const result = getEventAvailability({
      availableSeats: 0,
      dateTime: new Date(Date.now() + day).toISOString(),
    });
    expect(result).toMatchObject({ isSoldOut: true, isBookable: false, label: 'Sold out' });
  });

  it('marks past events as started', () => {
    const result = getEventAvailability({
      availableSeats: 10,
      dateTime: new Date(Date.now() - day).toISOString(),
    });
    expect(result).toMatchObject({ hasStarted: true, isBookable: false, label: 'Event started' });
  });

  it('uses singular wording for one seat', () => {
    const result = getEventAvailability({
      availableSeats: 1,
      dateTime: new Date(Date.now() + day).toISOString(),
    });
    expect(result.label).toBe('1 seat left');
  });
});

describe('validateLogin', () => {
  it('requires email and password', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'Email is required',
      password: 'Password is required',
    });
  });

  it('rejects malformed emails', () => {
    expect(validateLogin({ email: 'bad', password: 'x' }).email).toBe('Enter a valid email address');
  });

  it('returns no errors for valid input', () => {
    expect(validateLogin({ email: 'a@b.com', password: 'secret' })).toEqual({});
  });
});

describe('validateRegistration', () => {
  const valid = { name: 'Jane', email: 'jane@x.com', password: 'Password1', confirmPassword: 'Password1' };

  it('accepts valid data', () => {
    expect(validateRegistration(valid)).toEqual({});
  });

  it('requires a name', () => {
    expect(validateRegistration({ ...valid, name: '  ' }).name).toBe('Full name is required');
  });

  it('requires a password of at least 8 characters', () => {
    expect(validateRegistration({ ...valid, password: 'short', confirmPassword: 'short' }).password).toBe(
      'Password must be at least 8 characters',
    );
  });

  it('requires matching passwords', () => {
    expect(validateRegistration({ ...valid, confirmPassword: 'Different1' }).confirmPassword).toBe(
      'Passwords do not match',
    );
  });
});

describe('validateFilters', () => {
  it('accepts empty filters', () => {
    expect(validateFilters({})).toEqual({});
  });

  it('rejects a start date after the end date', () => {
    expect(validateFilters({ startDate: '2030-02-01', endDate: '2030-01-01' }).endDate).toBe(
      'End date must be on or after the start date',
    );
  });

  it('rejects negative prices', () => {
    expect(validateFilters({ minPrice: '-1' }).minPrice).toBe('Price cannot be negative');
  });

  it('rejects min price greater than max price', () => {
    expect(validateFilters({ minPrice: '500', maxPrice: '100' }).maxPrice).toBe(
      'Max price must be greater than or equal to min price',
    );
  });
});

describe('validateEventForm', () => {
  const valid = {
    eventCode: 'EVT-1',
    name: 'Show',
    venue: 'Hall',
    category: 'Music',
    dateTime: new Date(Date.now() + day).toISOString().slice(0, 16),
    ticketPrice: '500',
    availableSeats: '100',
  };

  it('accepts valid data', () => {
    expect(validateEventForm(valid)).toEqual({});
  });

  it('requires all mandatory fields', () => {
    const errors = validateEventForm({});
    expect(Object.keys(errors).sort()).toEqual(
      ['availableSeats', 'category', 'dateTime', 'eventCode', 'name', 'ticketPrice', 'venue'].sort(),
    );
  });

  it('rejects past dates, negative prices and fractional seats', () => {
    const errors = validateEventForm({
      ...valid,
      dateTime: new Date(Date.now() - day).toISOString().slice(0, 16),
      ticketPrice: '-5',
      availableSeats: '2.5',
    });
    expect(errors.dateTime).toBe('Date and time must be in the future');
    expect(errors.ticketPrice).toBe('Ticket price cannot be negative');
    expect(errors.availableSeats).toBe('Available seats must be a whole number of 0 or more');
  });
});
