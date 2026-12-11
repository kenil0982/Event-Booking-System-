import { useState } from 'react';
import { validateRegistration } from '../utils/validation';
import ErrorMessage from './ErrorMessage';
import FormField from './FormField';

const initial = { name: '', email: '', password: '', confirmPassword: '' };

export default function RegistrationForm({ onSubmit, error, loading = false }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});

  const change = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const nextErrors = validateRegistration(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      onSubmit({ name: values.name.trim(), email: values.email.trim(), password: values.password });
    }
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <ErrorMessage message={error} />
      <FormField id="reg-name" label="Full name" error={errors.name}>
        {(props) => <input {...props} name="name" autoComplete="name" value={values.name} onChange={change} />}
      </FormField>
      <FormField id="reg-email" label="Email" error={errors.email}>
        {(props) => (
          <input {...props} type="email" name="email" autoComplete="email" value={values.email} onChange={change} />
        )}
      </FormField>
      <FormField id="reg-password" label="Password" error={errors.password} hint="At least 8 characters">
        {(props) => (
          <input
            {...props}
            type="password"
            name="password"
            autoComplete="new-password"
            value={values.password}
            onChange={change}
          />
        )}
      </FormField>
      <FormField id="reg-confirm" label="Confirm password" error={errors.confirmPassword}>
        {(props) => (
          <input
            {...props}
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={change}
          />
        )}
      </FormField>
      <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
        {loading ? 'Creating account...' : 'Create account'}
      </button>
    </form>
  );
}
