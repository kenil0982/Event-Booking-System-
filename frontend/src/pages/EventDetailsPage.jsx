import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import BookingModal from '../components/BookingModal';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAsync } from '../hooks/useAsync';
import { getErrorMessage } from '../services/api';
import { bookingService } from '../services/bookingService';
import { eventService } from '../services/eventService';
import { formatCurrency, formatDateTime, getEventAvailability } from '../utils/format';

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: event, loading, error } = useAsync(() => eventService.get(id), [id]);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState(null);

  if (loading) return <LoadingSpinner label="Loading event..." />;
  if (error) {
    return (
      <div className="page">
        <ErrorMessage message={error} />
        <Link to="/" className="back-link">
          ← Back to events
        </Link>
      </div>
    );
  }

  const availability = getEventAvailability(event);

  const closeModal = () => {
    setModalOpen(false);
    setBookingError(null);
  };

  const confirmBooking = async (tickets) => {
    setSubmitting(true);
    setBookingError(null);
    try {
      const booking = await bookingService.book(event.id, tickets);
      navigate(`/bookings/${booking.id}/confirmation`, {
        state: { booking: { ...booking, event: booking.event ?? event } },
      });
    } catch (err) {
      setBookingError(getErrorMessage(err, 'Booking failed. Please try again.'));
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <Link to="/" className="back-link">
        ← Back to events
      </Link>
      <article className="event-details">
        <div className="event-details-media">
          {event.imageUrl ? (
            <img src={event.imageUrl} alt={event.name} />
          ) : (
            <div className="event-image-placeholder" aria-hidden="true">
              {event.category?.charAt(0)}
            </div>
          )}
        </div>
        <div className="event-details-body">
          <span className="badge">{event.category}</span>
          <h1>{event.name}</h1>
          <dl className="details-list">
            <div>
              <dt>Date &amp; time</dt>
              <dd>{formatDateTime(event.dateTime)}</dd>
            </div>
            <div>
              <dt>Venue</dt>
              <dd>{event.venue}</dd>
            </div>
            <div>
              <dt>Ticket price</dt>
              <dd className="price">{formatCurrency(event.ticketPrice)}</dd>
            </div>
            <div>
              <dt>Availability</dt>
              <dd>
                <span className={`badge ${availability.isBookable ? 'badge-success' : 'badge-muted'}`}>
                  {availability.label}
                </span>
              </dd>
            </div>
            <div>
              <dt>Event code</dt>
              <dd className="mono">{event.eventCode}</dd>
            </div>
          </dl>
          {availability.isBookable ? (
            <button type="button" className="btn btn-primary btn-lg" onClick={() => setModalOpen(true)}>
              Book now
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-lg"
              disabled
              aria-label={availability.hasStarted ? 'Booking closed' : 'Sold out - booking unavailable'}
            >
              {availability.hasStarted ? 'Booking closed' : 'Unavailable'}
            </button>
          )}
        </div>
      </article>
      {modalOpen && (
        <BookingModal
          event={event}
          onConfirm={confirmBooking}
          onClose={closeModal}
          submitting={submitting}
          error={bookingError}
        />
      )}
    </div>
  );
}
