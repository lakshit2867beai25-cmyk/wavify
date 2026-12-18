import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { validateSignupForm, getPasswordStrength } from '../utils/validation';

function SignupPage() {
  const navigate = useNavigate();
  const { currentUser, signup, logout } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);

  const strength = useMemo(() => getPasswordStrength(formData.password), [formData.password]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setStatusMessage(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateSignupForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const result = signup(formData);
    if (!result.ok) {
      if (result.field) {
        setErrors((prev) => ({ ...prev, [result.field]: result.message }));
      } else {
        setStatusMessage({ type: 'error', text: result.message });
      }
      return;
    }

    setStatusMessage({
      type: 'success',
      text: `Account created! Welcome to Wavify, ${result.user.name}.`,
    });
    setTimeout(() => navigate('/plans'), 550);
  };

  if (currentUser) {
    return (
      <section className="view-section active auth-page">
        <div className="auth-container">
          <div className="auth-card auth-logged-in-card">
            <div className="auth-avatar-large">{currentUser.name.charAt(0).toUpperCase()}</div>
            <span className="auth-eyebrow">
              {statusMessage?.type === 'success' ? 'ACCOUNT CREATED' : 'SIGNED IN'}
            </span>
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
                Go to Home
              </button>
              <button type="button" className="btn-subtle-outline" onClick={logout}>
                Log Out to Create New Account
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
            <span className="auth-eyebrow">CREATE ACCOUNT</span>
            <h1 className="auth-title">
              Sign up to start <em className="serif-italic-accent">listening</em>.
            </h1>
            <p className="auth-subtitle">
              Create your free Wavify account to build playlists, save favorites, and choose a plan.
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
              <label htmlFor="signup-name">Full Name</label>
              <div className="auth-input-wrap">
                <i className="fa-regular fa-user auth-input-icon" />
                <input
                  id="signup-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'signup-name-error' : undefined}
                />
              </div>
              {errors.name && (
                <p id="signup-name-error" className="form-error">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="signup-email">Email Address</label>
              <div className="auth-input-wrap">
                <i className="fa-regular fa-envelope auth-input-icon" />
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'signup-email-error' : undefined}
                />
              </div>
              {errors.email && (
                <p id="signup-email-error" className="form-error">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="signup-password">Password</label>
              <div className="auth-input-wrap">
                <i className="fa-solid fa-lock auth-input-icon" />
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'signup-password-error' : undefined}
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
              {formData.password && (
                <div className="password-strength-row">
                  <div className="password-strength-bars" aria-hidden="true">
                    {[1, 2, 3, 4].map((lvl) => (
                      <span
                        key={lvl}
                        className={`strength-bar ${strength.score >= lvl ? `lvl-${strength.score}` : ''}`}
                      />
                    ))}
                  </div>
                  <span className="password-strength-label">{strength.label}</span>
                </div>
              )}
              {errors.password && (
                <p id="signup-password-error" className="form-error">
                  {errors.password}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="signup-confirm">Confirm Password</label>
              <div className="auth-input-wrap">
                <i className="fa-solid fa-shield-halved auth-input-icon" />
                <input
                  id="signup-confirm"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={errors.confirmPassword ? 'signup-confirm-error' : undefined}
                />
              </div>
              {errors.confirmPassword && (
                <p id="signup-confirm-error" className="form-error">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <div className="form-group">
              <label className="checkbox-container">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={formData.acceptTerms}
                  onChange={handleChange}
                />
                <span>I agree to Wavify's Terms of Service and Privacy Policy</span>
              </label>
              {errors.acceptTerms && <p className="form-error">{errors.acceptTerms}</p>}
            </div>

            <button type="submit" className="auth-submit-btn">
              Create Account <i className="fa-solid fa-arrow-right" />
            </button>
          </form>

          <p className="auth-switch-text">
            Already have an account?{' '}
            <Link to="/login" className="btn-link">
              Log in here
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default SignupPage;
