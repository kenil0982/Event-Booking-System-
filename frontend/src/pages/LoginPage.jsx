import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import LoginForm from '../components/LoginForm';
import AuthShowcase from '../components/AuthShowcase';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const redirectTo = location.state?.from?.pathname || '/';

  if (isAuthenticated && !loading) return <Navigate to={redirectTo} replace />;

  const submit = async (credentials) => {
    setLoading(true);
    setError(null);
    try {
      await login(credentials);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Login failed. Please try again.'));
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <AuthShowcase />
      <section className="card auth-card">
        <h1>Welcome back</h1>
        <p className="muted">Log in to book tickets and manage your bookings.</p>
        <LoginForm onSubmit={submit} error={error} loading={loading} />
        <p className="auth-switch">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </section>
    </div>
  );
}
