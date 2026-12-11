import { useState } from 'react';
import { validateLogin } from '../utils/validation';
import ErrorMessage from './ErrorMessage';
import FormField from './FormField';

export default function LoginForm({ onSubmit, error, loading = false }) {
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  const change = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const nextErrors = validateLogin(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      onSubmit({ email: values.email.trim(), password: values.password });
    }
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <ErrorMessage message={error} />
      <FormField id="login-email" label="Email" error={errors.email}>
        {(props) => (
          <input {...props} type="email" name="email" autoComplete="email" value={values.email} onChange={change} />
        )}
      </FormField>
      <FormField id="login-password" label="Password" error={errors.password}>
        {(props) => (
          <input
            {...props}
            type="password"
            name="password"
            autoComplete="current-password"
            value={values.password}
            onChange={change}
          />
        )}
      </FormField>
      <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
        {loading ? 'Logging in...' : 'Log in'}
      </button>
    </form>
  );
}
