import { formatCurrency, formatDate, formatDateTime } from '../utils/format';

export default function BookingCard({ booking, onCancel }) {
  const statusClass = booking.status === 'CONFIRMED' ? 'badge-success' : 'badge-muted';
  return (
    <article className="booking-card">
      <header className="booking-card-header">
        <h3>{booking.event.name}</h3>
        <span className={`badge ${statusClass}`}>{booking.status}</span>
      </header>
      <dl className="booking-details">
        <div>
          <dt>Booking ID</dt>
          <dd className="mono">{booking.id.slice(0, 8).toUpperCase()}</dd>
        </div>
        <div>
          <dt>Event date</dt>
          <dd>{formatDateTime(booking.event.dateTime)}</dd>
        </div>
        <div>
          <dt>Venue</dt>
          <dd>{booking.event.venue}</dd>
        </div>
        <div>
          <dt>Tickets</dt>
          <dd>{booking.tickets}</dd>
        </div>
        <div>
          <dt>Total price</dt>
          <dd>{formatCurrency(booking.totalPrice)}</dd>
        </div>
        <div>
          <dt>Booked on</dt>
          <dd>{formatDate(booking.bookingDate)}</dd>
        </div>
      </dl>
      {booking.canCancel && (
        <div className="booking-card-actions">
          <button type="button" className="btn btn-danger btn-sm" onClick={() => onCancel(booking)}>
            Cancel booking
          </button>
        </div>
      )}
    </article>
  );
}
