import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RegistrationForm from '../components/RegistrationForm';

async function fill({ name = 'Jane Doe', email = 'jane@example.com', password = 'Password1', confirm = 'Password1' }) {
  if (name) await userEvent.type(screen.getByLabelText(/full name/i), name);
  if (email) await userEvent.type(screen.getByLabelText(/^email/i), email);
  if (password) await userEvent.type(screen.getByLabelText(/^password/i), password);
  if (confirm) await userEvent.type(screen.getByLabelText(/confirm password/i), confirm);
}

describe('RegistrationForm', () => {
  it('validates required fields', async () => {
    const onSubmit = jest.fn();
    render(<RegistrationForm onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(screen.getByText('Full name is required')).toBeInTheDocument();
    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('rejects short passwords', async () => {
    const onSubmit = jest.fn();
    render(<RegistrationForm onSubmit={onSubmit} />);

    await fill({ password: 'short', confirm: 'short' });
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('rejects mismatched passwords', async () => {
    const onSubmit = jest.fn();
    render(<RegistrationForm onSubmit={onSubmit} />);

    await fill({ confirm: 'Different1' });
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('marks invalid fields as aria-invalid', async () => {
    render(<RegistrationForm onSubmit={jest.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(screen.getByLabelText(/full name/i)).toHaveAttribute('aria-invalid', 'true');
  });

  it('submits valid data without the confirmation field', async () => {
    const onSubmit = jest.fn();
    render(<RegistrationForm onSubmit={onSubmit} />);

    await fill({});
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'Password1',
    });
  });
});
