import { Link, useLocation } from 'react-router-dom';
import { formatCurrency, formatDateTime } from '../utils/format';

export default function BookingConfirmationPage() {
  const booking = useLocation().state?.booking;

  return (
    <div className="page page-narrow">
      <section className="card confirmation">
        {booking ? (
          <>
            <div className="confirmation-icon" aria-hidden="true">
              ✓
            </div>
            <h1>Booking confirmed</h1>
            <p>Your tickets are reserved. A summary of your booking is below.</p>
            <dl className="details-list">
              <div>
                <dt>Booking ID</dt>
                <dd className="mono">{booking.id.slice(0, 8).toUpperCase()}</dd>
              </div>
              <div>
                <dt>Event</dt>
                <dd>{booking.event?.name}</dd>
              </div>
              {booking.event?.dateTime && (
                <div>
                  <dt>Date &amp; time</dt>
                  <dd>{formatDateTime(booking.event.dateTime)}</dd>
                </div>
              )}
              {booking.event?.venue && (
                <div>
                  <dt>Venue</dt>
                  <dd>{booking.event.venue}</dd>
                </div>
              )}
              <div>
                <dt>Tickets</dt>
                <dd>{booking.tickets}</dd>
              </div>
              <div>
                <dt>Total paid</dt>
                <dd className="price">{formatCurrency(booking.totalPrice)}</dd>
              </div>
            </dl>
          </>
        ) : (
          <>
            <h1>Booking</h1>
            <p>Booking details are no longer available on this page. You can find all your bookings below.</p>
          </>
        )}
        <div className="form-actions">
          <Link to="/bookings" className="btn btn-primary">
            View my bookings
          </Link>
          <Link to="/" className="btn btn-ghost">
            Browse more events
          </Link>
        </div>
      </section>
    </div>
  );
}
