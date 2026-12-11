import { Link, NavLink } from 'react-router-dom';

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: '📊', end: true },
  { to: '/admin/events', label: 'Manage events', icon: '🗂️', end: true },
  { to: '/admin/events/new', label: 'Create event', icon: '✨' },
];

export default function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <p className="admin-sidebar-title">Admin panel</p>
      <nav aria-label="Admin">
        {LINKS.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end}>
            <span className="admin-nav-icon" aria-hidden="true">
              {l.icon}
            </span>
            {l.label}
          </NavLink>
        ))}
      </nav>
      <Link to="/" className="admin-sidebar-site">
        ← Back to site
      </Link>
    </aside>
  );
}
