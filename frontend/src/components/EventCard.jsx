import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getCategoryMeta } from '../utils/categories';
import { formatEventDate, formatPriceLabel, getEventAvailability } from '../utils/format';
import Icon from './Icon';

export default function EventCard({ event }) {
  const [saved, setSaved] = useState(false);
  const availability = getEventAvailability(event);
  const meta = getCategoryMeta(event.category);
  const statusClass = availability.isBookable
    ? event.availableSeats <= 10
      ? 'badge-warning'
      : 'badge-success'
    : 'badge-muted';

  return (
    <article className="event-card" style={{ '--tile-color': meta.color, '--tile-tint': meta.tint }}>
      <div className="event-card-media">
        {event.imageUrl ? (
          <img src={event.imageUrl} alt={event.name} loading="lazy" />
        ) : (
          <div className="event-card-placeholder" aria-hidden="true">
            {meta.emoji}
          </div>
        )}
        <span className="badge badge-category">{event.category}</span>
        <button
          type="button"
          className={`save-btn${saved ? ' saved' : ''}`}
          aria-pressed={saved}
          aria-label={`Save ${event.name}`}
          onClick={() => setSaved((s) => !s)}
        >
          <Icon name="star" size={16} filled={saved} />
        </button>
      </div>
      <div className="event-card-body">
        <p className="event-date">
          <time dateTime={event.dateTime}>{formatEventDate(event.dateTime)}</time>
        </p>
        <h3 className="event-card-title">
          <Link to={`/events/${event.id}`}>{event.name}</Link>
        </h3>
        <p className="event-meta">{event.venue}</p>
        <div className="event-card-footer">
          <div className="event-card-stats">
            <span className={`badge ${statusClass}`}>{availability.label}</span>
            <span className="price-tag">
              <Icon name="ticket" size={15} />
              <span className="price">{formatPriceLabel(event.ticketPrice)}</span>
            </span>
          </div>
          {availability.isBookable ? (
            <Link className="btn btn-primary btn-sm btn-pill" to={`/events/${event.id}`} aria-label={`Book Now: ${event.name}`}>
              Book Now
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn-sm btn-pill"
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
