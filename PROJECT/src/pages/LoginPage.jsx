import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { validateLoginForm } from '../utils/validation';

function LoginPage() {
  const navigate = useNavigate();
  const { currentUser, login, loginDemoUser, logout } = useAuth();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setStatusMessage(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateLoginForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const result = login(formData);
    if (!result.ok) {
      setStatusMessage({ type: 'error', text: result.message });
      return;
    }

    setStatusMessage({ type: 'success', text: `Welcome back, ${result.user.name}!` });
    setTimeout(() => navigate('/'), 500);
  };

  const handleDemoLogin = () => {
    const user = loginDemoUser();
    setStatusMessage({ type: 'success', text: `Signed in as ${user.name}` });
    setTimeout(() => navigate('/'), 350);
  };

  if (currentUser) {
    return (
      <section className="view-section active auth-page">
        <div className="auth-container">
          <div className="auth-card auth-logged-in-card">
            <div className="auth-avatar-large">{currentUser.name.charAt(0).toUpperCase()}</div>
            <span className="auth-eyebrow">SIGNED IN</span>
            <h1 className="auth-title">{currentUser.name}</h1>
            <p className="auth-subtitle">{currentUser.email}</p>

            {statusMessage && (
              <div className={`auth-alert ${statusMessage.type}`} role="status">
                <i className="fa-solid fa-circle-check" />
                <span>{statusMessage.text}</span>
              </div>
            )}

            <div className="auth-logged-in-actions">
              <button type="button" className="btn-subtle-primary" onClick={() => navigate('/')}>
                <i className="fa-solid fa-headphones" /> Continue Listening
              </button>
              <button
                type="button"
                className="btn-subtle-secondary"
                onClick={() => navigate('/profile')}
              >
                <i className="fa-regular fa-user" /> Profile
              </button>
              <button type="button" className="btn-subtle-outline" onClick={logout}>
                <i className="fa-solid fa-right-from-bracket" /> Log Out
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="view-section active auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="brand-wave-icon small" aria-hidden="true">
              <span></span><span></span><span></span><span></span><span></span>
            </div>
            <span className="auth-eyebrow">LOG IN TO WAVIFY</span>
            <h1 className="auth-title">
              Welcome <em className="serif-italic-accent">back</em>, listener.
            </h1>
            <p className="auth-subtitle">
              Sign in to access your saved playlists, liked tracks, and subscription benefits.
            </p>
          </div>

          {statusMessage && (
            <div className={`auth-alert ${statusMessage.type}`} role="alert">
              <i
                className={`fa-solid ${
                  statusMessage.type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'
                }`}
              />
              <span>{statusMessage.text}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="login-email">Email Address</label>
              <div className="auth-input-wrap">
                <i className="fa-regular fa-envelope auth-input-icon" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'login-email-error' : undefined}
                />
              </div>
              {errors.email && (
                <p id="login-email-error" className="form-error">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <div className="auth-input-wrap">
                <i className="fa-solid fa-lock auth-input-icon" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'login-password-error' : undefined}
                />
                <button
                  type="button"
                  className="auth-toggle-password"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <i className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
                </button>
              </div>
              {errors.password && (
                <p id="login-password-error" className="form-error">
                  {errors.password}
                </p>
              )}
            </div>

            <label className="checkbox-container">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember my session on this browser</span>
            </label>

            <button type="submit" className="auth-submit-btn">
              Log In <i className="fa-solid fa-arrow-right" />
            </button>
          </form>

          <div className="social-auth-separator">
            <span>or</span>
          </div>

          <button type="button" className="btn-subtle-secondary full-width" onClick={handleDemoLogin}>
            <i className="fa-solid fa-bolt" /> Quick Sign In with Demo Account
          </button>

          <p className="auth-switch-text">
            Don't have an account yet?{' '}
            <Link to="/signup" className="btn-link">
              Sign up for Wavify
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default LoginPage;
