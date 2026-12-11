import { Link } from 'react-router-dom';
import ErrorMessage from '../../components/ErrorMessage';
import Icon from '../../components/Icon';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { useAsync } from '../../hooks/useAsync';
import { eventService } from '../../services/eventService';
import { getCategoryMeta } from '../../utils/categories';
import { formatEventDate } from '../../utils/format';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { data: events, loading, error, reload } = useAsync(() => eventService.list({ includePast: true }), []);

  const all = events ?? [];
  const now = Date.now();
  const upcoming = all.filter((e) => new Date(e.dateTime).getTime() > now);
  const stats = [
    { label: 'Total events', value: all.length, icon: '🗓️', tone: 'blue' },
    { label: 'Upcoming events', value: upcoming.length, icon: '🚀', tone: 'green' },
    { label: 'Sold-out events', value: all.filter((e) => e.availableSeats === 0).length, icon: '🔥', tone: 'pink' },
    { label: 'Seats available', value: upcoming.reduce((sum, e) => sum + e.availableSeats, 0), icon: '🎟️', tone: 'orange' },
  ];

  const counts = all.reduce((acc, e) => ({ ...acc, [e.category]: (acc[e.category] ?? 0) + 1 }), {});
  const byCategory = Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const maxCount = Math.max(1, ...byCategory.map(([, c]) => c));

  return (
    <>
      <section className="admin-welcome">
        <div>
          <p className="admin-welcome-kicker">Welcome back, {user?.name ?? 'Admin'} 👋</p>
          <h1>Admin dashboard</h1>
          <p>Here&apos;s what&apos;s happening with your events today.</p>
        </div>
        <Link to="/admin/events/new" className="btn btn-light btn-pill">
          <Icon name="plus" size={16} /> Create event
        </Link>
      </section>
      {loading && <LoadingSpinner label="Loading dashboard..." />}
      <ErrorMessage message={error} onRetry={reload} />
      {!loading && !error && (
        <>
          <div className="stat-grid">
            {stats.map((s) => (
              <div key={s.label} className={`stat-card stat-${s.tone}`}>
                <span className="stat-icon" aria-hidden="true">
                  {s.icon}
                </span>
                <span className="stat-value">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            ))}
          </div>
          <div className="dashboard-grid">
            <section className="card">
              <div className="section-head">
                <h2 className="section-title">Next up</h2>
                <Link to="/admin/events" className="see-all">
                  Manage →
                </Link>
              </div>
              {upcoming.length === 0 ? (
                <p className="muted">No upcoming events scheduled.</p>
              ) : (
                <ul className="simple-list upcoming-list">
                  {upcoming.slice(0, 5).map((e) => {
                    const meta = getCategoryMeta(e.category);
                    return (
                      <li key={e.id}>
                        <span className="table-thumb" style={{ '--tile-tint': meta.tint }} aria-hidden="true">
                          {e.imageUrl ? <img src={e.imageUrl} alt="" /> : meta.emoji}
                        </span>
                        <div className="upcoming-info">
                          <Link to={`/admin/events/${e.id}/edit`}>{e.name}</Link>
                          <span className="muted small">
                            {formatEventDate(e.dateTime)} · {e.availableSeats} seats left
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
            <section className="card">
              <h2 className="section-title">Events by category</h2>
              {byCategory.length === 0 ? (
                <p className="muted">No events yet.</p>
              ) : (
                <ul className="category-breakdown" aria-label="Events by category">
                  {byCategory.map(([category, count]) => {
                    const meta = getCategoryMeta(category);
                    return (
                      <li key={category} style={{ '--tile-color': meta.color, '--tile-tint': meta.tint }}>
                        <span className="breakdown-emoji" aria-hidden="true">
                          {meta.emoji}
                        </span>
                        <span className="breakdown-name">{category}</span>
                        <span className="breakdown-count">{count}</span>
                        <span className="breakdown-bar" aria-hidden="true">
                          <span style={{ width: `${(count / maxCount) * 100}%` }} />
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}
