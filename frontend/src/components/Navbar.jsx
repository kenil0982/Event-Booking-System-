import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/login');
  };

  const close = () => setOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={close}>
          <span className="brand-mark" aria-hidden="true">🎟</span> EventHub
        </Link>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="sr-only">Toggle navigation</span>☰
        </button>
        <nav id="main-nav" className={`nav-links${open ? ' open' : ''}`} aria-label="Main">
          {isAuthenticated ? (
            <>
              <NavLink to="/" end onClick={close}>
                Events
              </NavLink>
              <NavLink to="/bookings" onClick={close}>
                My Bookings
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" onClick={close}>
                  Admin
                </NavLink>
              )}
              <NavLink to="/profile" onClick={close} className="nav-user" title={user?.email}>
                Profile
              </NavLink>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={close}>
                Log in
              </NavLink>
              <NavLink to="/register" className="btn btn-primary btn-sm" onClick={close}>
                Register
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
