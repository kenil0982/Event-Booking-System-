const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatCurrency(amount) {
  const value = Number(amount);
  const formatted = currencyFormatter.format(value);
  if (!Number.isInteger(value) && /\.\d$/.test(formatted)) {
    return `${formatted}0`;
  }
  return formatted;
}

export function formatDateTime(value) {
  return new Date(value).toLocaleString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function getEventAvailability(event, now = new Date()) {
  const isSoldOut = Number(event.availableSeats) <= 0;
  const hasStarted = new Date(event.dateTime).getTime() <= now.getTime();
  let label;
  if (hasStarted) label = 'Event started';
  else if (isSoldOut) label = 'Sold out';
  else label = `${event.availableSeats} seat${event.availableSeats === 1 ? '' : 's'} left`;
  return { isSoldOut, hasStarted, isBookable: !isSoldOut && !hasStarted, label };
}

export function toDateTimeLocal(value) {
  if (!value) return '';
  const d = new Date(value);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatEventDate(value) {
  const d = new Date(value);
  const pad = (n) => String(n).padStart(2, '0');
  const hours = d.getHours();
  const time = `${pad(hours % 12 || 12)}:${pad(d.getMinutes())} ${hours < 12 ? 'AM' : 'PM'}`;
  return `${DAYS[d.getDay()]}, ${pad(d.getDate())} ${MONTHS[d.getMonth()]} • ${time}`;
}

export function formatPriceLabel(price) {
  return Number(price) === 0 ? 'Free' : formatCurrency(price);
}

export function getCity(venue) {
  const parts = String(venue ?? '')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  return parts[parts.length - 1] ?? '';
}

export function groupEventsByCity(events) {
  const counts = new Map();
  (events ?? []).forEach((e) => {
    const city = getCity(e.venue);
    if (city) counts.set(city, (counts.get(city) ?? 0) + 1);
  });
  return [...counts.entries()]
    .map(([city, count]) => ({ city, count }))
    .sort((a, b) => b.count - a.count || a.city.localeCompare(b.city));
}
