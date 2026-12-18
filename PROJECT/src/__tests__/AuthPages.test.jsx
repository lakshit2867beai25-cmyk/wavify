import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import LoginPage from '../pages/LoginPage';
import SignupPage from '../pages/SignupPage';

function renderWithRouter(initialRoute = '/login') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/" element={<div>Home Destination</div>} />
          <Route path="/plans" element={<div>Plans Destination</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('LoginPage and SignupPage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('LoginPage displays validation errors on empty submit', () => {
    renderWithRouter('/login');
    fireEvent.click(screen.getByRole('button', { name: /log in/i }));
    expect(screen.getByText('Email address is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
  });

  test('SignupPage creates an account and persists user session', () => {
    renderWithRouter('/signup');
    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: 'Riya Verma' },
    });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'riya@wavify.app' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'StrongPass1!' },
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: 'StrongPass1!' },
    });

    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(screen.getByText(/account created! welcome to wavify, riya verma/i)).toBeInTheDocument();
    const storedUser = JSON.parse(localStorage.getItem('wavify-current-user'));
    expect(storedUser.email).toBe('riya@wavify.app');
  });
});
