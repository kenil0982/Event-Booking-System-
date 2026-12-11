import { Link } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../hooks/useAsync';
import { authService } from '../services/authService';
import { formatDate } from '../utils/format';

export default function ProfilePage() {
  const { user: storedUser, logout } = useAuth();
  const { data, loading, error } = useAsync(() => authService.me(), []);
  const user = data ?? storedUser;

  return (
    <div className="page page-narrow">
      <section className="card">
        <h1>My profile</h1>
        {loading && <LoadingSpinner label="Loading profile..." />}
        <ErrorMessage message={error} />
        {user && (
          <dl className="details-list">
            <div>
              <dt>Full name</dt>
              <dd>{user.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>
                <span className="badge">{user.role}</span>
              </dd>
            </div>
            {user.createdAt && (
              <div>
                <dt>Member since</dt>
                <dd>{formatDate(user.createdAt)}</dd>
              </div>
            )}
          </dl>
        )}
        <div className="form-actions">
          <Link to="/bookings" className="btn btn-primary">
            My bookings
          </Link>
          <button type="button" className="btn btn-ghost" onClick={logout}>
            Log out
          </button>
        </div>
      </section>
    </div>
  );
}
