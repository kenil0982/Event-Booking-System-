import { Link } from 'react-router-dom';
import ErrorMessage from '../../components/ErrorMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAsync } from '../../hooks/useAsync';
import { eventService } from '../../services/eventService';
import { formatDateTime } from '../../utils/format';

export default function AdminDashboardPage() {
  const { data: events, loading, error, reload } = useAsync(() => eventService.list({ includePast: true }), []);

  const now = Date.now();
  const upcoming = (events ?? []).filter((e) => new Date(e.dateTime).getTime() > now);
  const stats = [
    { label: 'Total events', value: events?.length ?? 0 },
    { label: 'Upcoming events', value: upcoming.length },
    { label: 'Sold-out events', value: (events ?? []).filter((e) => e.availableSeats === 0).length },
    { label: 'Seats available', value: upcoming.reduce((sum, e) => sum + e.availableSeats, 0) },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Admin dashboard</h1>
        <Link to="/admin/events/new" className="btn btn-primary">
          Create event
        </Link>
      </div>
      {loading && <LoadingSpinner label="Loading dashboard..." />}
      <ErrorMessage message={error} onRetry={reload} />
      {!loading && !error && (
        <>
          <div className="stat-grid">
            {stats.map((s) => (
              <div key={s.label} className="stat-card">
                <span className="stat-value">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            ))}
          </div>
          <section className="card">
            <h2 className="section-title">Next up</h2>
            {upcoming.length === 0 ? (
              <p className="muted">No upcoming events scheduled.</p>
            ) : (
              <ul className="simple-list">
                {upcoming.slice(0, 5).map((e) => (
                  <li key={e.id}>
                    <Link to={`/admin/events/${e.id}/edit`}>{e.name}</Link>
                    <span className="muted">
                      {formatDateTime(e.dateTime)} · {e.availableSeats} seats left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}
