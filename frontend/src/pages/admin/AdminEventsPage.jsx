import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import ErrorMessage from '../../components/ErrorMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAsync } from '../../hooks/useAsync';
import { getErrorMessage } from '../../services/api';
import { eventService } from '../../services/eventService';
import { getCategoryMeta } from '../../utils/categories';
import { formatCurrency, formatDateTime } from '../../utils/format';

function AddSeatsForm({ event, onAdd }) {
  const [seats, setSeats] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const value = Number(seats);
    if (!Number.isInteger(value) || value < 1) return;
    setBusy(true);
    const ok = await onAdd(event, value);
    setBusy(false);
    if (ok) setSeats('');
  };

  return (
    <form className="inline-form" onSubmit={submit}>
      <input
        type="number"
        min="1"
        step="1"
        placeholder="+ seats"
        aria-label={`Seats to add for ${event.name}`}
        value={seats}
        onChange={(e) => setSeats(e.target.value)}
      />
      <button type="submit" className="btn btn-ghost btn-sm" disabled={busy || !seats}>
        Add seats
      </button>
    </form>
  );
}

export default function AdminEventsPage() {
  const location = useLocation();
  const { data: events, loading, error, reload, setData } = useAsync(
    () => eventService.list({ includePast: true }),
    [],
  );
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [notice, setNotice] = useState(location.state?.message ?? null);

  const confirmDelete = async () => {
    setBusy(true);
    setActionError(null);
    setNotice(null);
    try {
      await eventService.remove(target.id);
      setData((list) => list.filter((e) => e.id !== target.id));
      setNotice(`"${target.name}" was deleted.`);
    } catch (err) {
      setActionError(getErrorMessage(err, 'Could not delete the event.'));
    } finally {
      setBusy(false);
      setTarget(null);
    }
  };

  const addSeats = async (event, seats) => {
    setActionError(null);
    setNotice(null);
    try {
      const updated = await eventService.addSeats(event.id, seats);
      setData((list) => list.map((e) => (e.id === updated.id ? updated : e)));
      setNotice(`Added ${seats} seats to "${event.name}".`);
      return true;
    } catch (err) {
      setActionError(getErrorMessage(err, 'Could not add seats.'));
      return false;
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>Manage events</h1>
        <Link to="/admin/events/new" className="btn btn-primary">
          Create event
        </Link>
      </div>
      {loading && <LoadingSpinner label="Loading events..." />}
      <ErrorMessage message={error} onRetry={reload} />
      <ErrorMessage message={actionError} />
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      {!loading && !error && events.length === 0 && (
        <div className="empty-state">
          <p>No events yet. Create your first event.</p>
        </div>
      )}
      {!loading && !error && events.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Event</th>
                <th scope="col">Date</th>
                <th scope="col">Price</th>
                <th scope="col">Seats</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <td data-label="Event">
                    <div className="table-event">
                      <span
                        className="table-thumb"
                        style={{ '--tile-tint': getCategoryMeta(event.category).tint }}
                        aria-hidden="true"
                      >
                        {event.imageUrl ? <img src={event.imageUrl} alt="" /> : getCategoryMeta(event.category).emoji}
                      </span>
                      <div>
                        <strong>{event.name}</strong>
                        <span className="muted mono small">
                          {event.eventCode} · {event.category} · {event.venue}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td data-label="Date">{formatDateTime(event.dateTime)}</td>
                  <td data-label="Price">{formatCurrency(event.ticketPrice)}</td>
                  <td data-label="Seats">
                    <span
                      className={`badge ${
                        event.availableSeats === 0 ? 'badge-muted' : event.availableSeats <= 10 ? 'badge-warning' : 'badge-success'
                      }`}
                    >
                      {event.availableSeats}
                    </span>
                  </td>
                  <td data-label="Actions">
                    <div className="row-actions">
                      <AddSeatsForm event={event} onAdd={addSeats} />
                      <Link to={`/admin/events/${event.id}/edit`} className="btn btn-ghost btn-sm">
                        Edit
                      </Link>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => setTarget(event)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmationDialog
        open={Boolean(target)}
        title="Delete this event?"
        message={target ? `"${target.name}" will be permanently removed. Events with bookings cannot be deleted.` : ''}
        confirmLabel="Delete event"
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
        busy={busy}
      />
    </>
  );
}
