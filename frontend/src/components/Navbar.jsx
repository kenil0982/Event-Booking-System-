import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES } from '../utils/categories';
import Icon from './Icon';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const showQuickSearch = isAuthenticated && location.pathname !== '/';

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/login');
  };

  const quickSearch = (e) => {
    e.preventDefault();
    const name = term.trim();
    navigate(name ? `/search?name=${encodeURIComponent(name)}` : '/search');
    setTerm('');
  };

  const close = () => setOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={close}>
          <span className="brand-mark" aria-hidden="true">e</span>
          <span className="brand-text">
            Event<span>Hub</span>
          </span>
        </Link>
        {showQuickSearch && (
          <form className="nav-search" role="search" onSubmit={quickSearch}>
            <Icon name="search" size={18} />
            <label htmlFor="nav-search-input" className="sr-only">
              Quick search
            </label>
            <input
              id="nav-search-input"
              type="search"
              placeholder="Search events"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
          </form>
        )}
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
                <span className="avatar" aria-hidden="true">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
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
              <NavLink to="/register" className="btn btn-primary btn-sm btn-pill" onClick={close}>
                Register
              </NavLink>
            </>
          )}
        </nav>
      </div>
      {isAuthenticated && (
        <nav className="category-nav" aria-label="Categories">
          <div className="container category-nav-inner">
            <NavLink to="/" end>
              All
            </NavLink>
            {CATEGORIES.map((c) => (
              <Link key={c} to={`/search?category=${encodeURIComponent(c)}`}>
                {c}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
