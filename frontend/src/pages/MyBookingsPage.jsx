import { useState } from 'react';
import { Link } from 'react-router-dom';
import BookingCard from '../components/BookingCard';
import ConfirmationDialog from '../components/ConfirmationDialog';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAsync } from '../hooks/useAsync';
import { getErrorMessage } from '../services/api';
import { bookingService } from '../services/bookingService';

export default function MyBookingsPage() {
  const { data: bookings, loading, error, reload, setData } = useAsync(() => bookingService.myBookings(), []);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [notice, setNotice] = useState(null);

  const confirmCancel = async () => {
    setBusy(true);
    setActionError(null);
    setNotice(null);
    try {
      const updated = await bookingService.cancel(target.id);
      setData((list) => list.map((b) => (b.id === updated.id ? { ...b, ...updated, event: updated.event ?? b.event } : b)));
      setNotice('Your booking was cancelled and the seats were released.');
    } catch (err) {
      setActionError(getErrorMessage(err, 'Could not cancel the booking.'));
    } finally {
      setBusy(false);
      setTarget(null);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>My bookings</h1>
      </div>
      {loading && <LoadingSpinner label="Loading bookings..." />}
      <ErrorMessage message={error} onRetry={reload} />
      <ErrorMessage message={actionError} />
      {notice && <p className="notice">{notice}</p>}
      {!loading && !error && bookings.length === 0 && (
        <div className="empty-state">
          <p>You have no bookings yet.</p>
          <Link to="/" className="btn btn-primary">
            Browse events
          </Link>
        </div>
      )}
      {!loading && !error && bookings.length > 0 && (
        <div className="booking-list">
          {bookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking} onCancel={setTarget} />
          ))}
        </div>
      )}
      <ConfirmationDialog
        open={Boolean(target)}
        title="Cancel this booking?"
        message={
          target
            ? `Your ${target.tickets} ticket${target.tickets === 1 ? '' : 's'} for ${target.event.name} will be released. This cannot be undone.`
            : ''
        }
        confirmLabel="Yes, cancel booking"
        onConfirm={confirmCancel}
        onCancel={() => setTarget(null)}
        busy={busy}
      />
    </div>
  );
}
