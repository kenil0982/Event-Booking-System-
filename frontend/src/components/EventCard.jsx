import { Link } from 'react-router-dom';
import { formatCurrency, formatDateTime, getEventAvailability } from '../utils/format';

export default function EventCard({ event }) {
  const availability = getEventAvailability(event);
  const statusClass = availability.isBookable
    ? event.availableSeats <= 10
      ? 'badge-warning'
      : 'badge-success'
    : 'badge-muted';

  return (
    <article className="event-card">
      <div className="event-card-media">
        {event.imageUrl ? (
          <img src={event.imageUrl} alt={event.name} loading="lazy" />
        ) : (
          <div className="event-card-placeholder" aria-hidden="true">
            {event.category.slice(0, 1)}
          </div>
        )}
        <span className="badge badge-category">{event.category}</span>
      </div>
      <div className="event-card-body">
        <h3 className="event-card-title">
          <Link to={`/events/${event.id}`}>{event.name}</Link>
        </h3>
        <p className="event-meta">
          <time dateTime={event.dateTime}>{formatDateTime(event.dateTime)}</time>
        </p>
        <p className="event-meta">{event.venue}</p>
        <div className="event-card-footer">
          <div>
            <span className="price">{formatCurrency(event.ticketPrice)}</span>
            <span className={`badge ${statusClass}`}>{availability.label}</span>
          </div>
          {availability.isBookable ? (
            <Link className="btn btn-primary btn-sm" to={`/events/${event.id}`} aria-label={`Book Now: ${event.name}`}>
              Book Now
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn-sm"
              disabled
              aria-label={availability.hasStarted ? 'Booking closed' : 'Sold out - booking unavailable'}
            >
              {availability.hasStarted ? 'Booking closed' : 'Unavailable'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
