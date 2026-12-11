import { NavLink } from 'react-router-dom';

export default function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <nav aria-label="Admin">
        <NavLink to="/admin" end>
          Dashboard
        </NavLink>
        <NavLink to="/admin/events" end>
          Manage events
        </NavLink>
        <NavLink to="/admin/events/new">Create event</NavLink>
      </nav>
    </aside>
  );
}
