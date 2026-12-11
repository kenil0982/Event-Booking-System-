import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import RegistrationForm from '../components/RegistrationForm';
import AuthShowcase from '../components/AuthShowcase';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

export default function RegisterPage() {
  const { register, login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  if (isAuthenticated && !loading) return <Navigate to="/" replace />;

  const submit = async (payload) => {
    setLoading(true);
    setError(null);
    try {
      await register(payload);
      await login({ email: payload.email, password: payload.password });
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed. Please try again.'));
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <AuthShowcase />
      <section className="card auth-card">
        <h1>Create your account</h1>
        <p className="muted">Join EventHub to discover and book events.</p>
        <RegistrationForm onSubmit={submit} error={error} loading={loading} />
        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </section>
    </div>
  );
}
