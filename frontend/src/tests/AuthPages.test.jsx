import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import { authService } from '../services/authService';
import { renderWithProviders } from './testUtils';

jest.mock('../services/authService');

describe('LoginPage', () => {
  it('logs in and redirects home', async () => {
    authService.login.mockResolvedValue({
      token: 't',
      user: { id: 'u1', name: 'Jane', email: 'jane@example.com', role: 'USER' },
    });

    renderWithProviders(<LoginPage />, { route: '/login', path: '/login', extraRoutes: { '/': <p>Home</p> } });

    await userEvent.type(screen.getByLabelText(/email/i), 'jane@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'Password1');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByText('Home')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('etb_auth')).token).toBe('t');
  });

  it('shows invalid credential errors', async () => {
    authService.login.mockRejectedValue({ response: { data: { message: 'Invalid email or password' } } });

    renderWithProviders(<LoginPage />, { route: '/login', path: '/login' });

    await userEvent.type(screen.getByLabelText(/email/i), 'jane@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });
});

describe('RegisterPage', () => {
  it('registers, logs in automatically and redirects home', async () => {
    authService.register.mockResolvedValue({ id: 'u1' });
    authService.login.mockResolvedValue({
      token: 't',
      user: { id: 'u1', name: 'Jane', email: 'jane@example.com', role: 'USER' },
    });

    renderWithProviders(<RegisterPage />, {
      route: '/register',
      path: '/register',
      extraRoutes: { '/': <p>Home</p> },
    });

    await userEvent.type(screen.getByLabelText(/full name/i), 'Jane');
    await userEvent.type(screen.getByLabelText(/^email/i), 'jane@example.com');
    await userEvent.type(screen.getByLabelText(/^password/i), 'Password1');
    await userEvent.type(screen.getByLabelText(/confirm password/i), 'Password1');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(authService.register).toHaveBeenCalledWith({ name: 'Jane', email: 'jane@example.com', password: 'Password1' });
    expect(await screen.findByText('Home')).toBeInTheDocument();
  });

  it('shows duplicate email errors', async () => {
    authService.register.mockRejectedValue({
      response: { data: { message: 'An account with this email already exists' } },
    });

    renderWithProviders(<RegisterPage />, { route: '/register', path: '/register' });

    await userEvent.type(screen.getByLabelText(/full name/i), 'Jane');
    await userEvent.type(screen.getByLabelText(/^email/i), 'jane@example.com');
    await userEvent.type(screen.getByLabelText(/^password/i), 'Password1');
    await userEvent.type(screen.getByLabelText(/confirm password/i), 'Password1');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('already exists');
  });
});
