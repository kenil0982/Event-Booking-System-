const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(email) {
  const value = (email ?? '').trim();
  if (!value) return 'Email is required';
  if (!EMAIL_RE.test(value)) return 'Enter a valid email address';
  return undefined;
}

function compact(errors) {
  return Object.fromEntries(Object.entries(errors).filter(([, v]) => v));
}

const isBlank = (v) => v === undefined || v === null || String(v).trim() === '';

export function validateLogin({ email, password }) {
  return compact({
    email: validateEmail(email),
    password: password ? undefined : 'Password is required',
  });
}

export function validateRegistration({ name, email, password, confirmPassword }) {
  let passwordError;
  if (!password) passwordError = 'Password is required';
  else if (password.length < 8) passwordError = 'Password must be at least 8 characters';

  return compact({
    name: isBlank(name) ? 'Full name is required' : undefined,
    email: validateEmail(email),
    password: passwordError,
    confirmPassword: password && password !== confirmPassword ? 'Passwords do not match' : undefined,
  });
}

function validatePrice(value) {
  if (isBlank(value)) return undefined;
  const n = Number(value);
  if (Number.isNaN(n)) return 'Price must be a number';
  if (n < 0) return 'Price cannot be negative';
  return undefined;
}

export function validateFilters({ startDate, endDate, minPrice, maxPrice } = {}) {
  const errors = {
    minPrice: validatePrice(minPrice),
    maxPrice: validatePrice(maxPrice),
  };
  if (startDate && endDate && startDate > endDate) {
    errors.endDate = 'End date must be on or after the start date';
  }
  if (!errors.minPrice && !errors.maxPrice && !isBlank(minPrice) && !isBlank(maxPrice)) {
    if (Number(minPrice) > Number(maxPrice)) {
      errors.maxPrice = 'Max price must be greater than or equal to min price';
    }
  }
  return compact(errors);
}

export function validateEventForm(values) {
  const errors = {
    eventCode: isBlank(values.eventCode) ? 'Event code is required' : undefined,
    name: isBlank(values.name) ? 'Event name is required' : undefined,
    venue: isBlank(values.venue) ? 'Venue is required' : undefined,
    category: isBlank(values.category) ? 'Category is required' : undefined,
  };

  if (isBlank(values.dateTime)) errors.dateTime = 'Date and time is required';
  else if (Number.isNaN(Date.parse(values.dateTime))) errors.dateTime = 'Enter a valid date and time';
  else if (new Date(values.dateTime).getTime() <= Date.now()) errors.dateTime = 'Date and time must be in the future';

  if (isBlank(values.ticketPrice)) errors.ticketPrice = 'Ticket price is required';
  else if (Number.isNaN(Number(values.ticketPrice))) errors.ticketPrice = 'Ticket price must be a number';
  else if (Number(values.ticketPrice) < 0) errors.ticketPrice = 'Ticket price cannot be negative';

  if (isBlank(values.availableSeats)) errors.availableSeats = 'Available seats is required';
  else if (!Number.isInteger(Number(values.availableSeats)) || Number(values.availableSeats) < 0) {
    errors.availableSeats = 'Available seats must be a whole number of 0 or more';
  }

  if (!isBlank(values.imageUrl)) {
    try {
      new URL(values.imageUrl);
    } catch {
      errors.imageUrl = 'Image URL must be a valid URL';
    }
  }

  return compact(errors);
}
