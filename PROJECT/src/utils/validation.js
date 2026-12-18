const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates login form inputs.
 */
export function validateLoginForm({ email, password }) {
  const errors = {};
  const trimmedEmail = (email || '').trim();

  if (!trimmedEmail) {
    errors.email = 'Email address is required';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address';
  }

  if (!password) {
    errors.password = 'Password is required';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  return errors;
}

/**
 * Validates signup form inputs.
 */
export function validateSignupForm({ name, email, password, confirmPassword, acceptTerms }) {
  const errors = validateLoginForm({ email, password });

  if (!name || !name.trim()) {
    errors.name = 'Full name is required';
  } else if (name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password';
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match';
  }

  if (acceptTerms === false) {
    errors.acceptTerms = 'Please accept the terms to create an account';
  }

  return errors;
}

/**
 * Evaluates password strength for visual feedback on signup.
 */
export function getPasswordStrength(password = '') {
  if (!password) return { score: 0, label: '' };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const labels = ['Weak', 'Fair', 'Good', 'Strong'];
  return {
    score,
    label: labels[Math.max(0, score - 1)] || 'Weak',
  };
}

/**
 * Validates simulated subscription checkout form.
 */
export function validateCheckoutForm({ method, upiId, cardNumber, expiry, cvv, billingName }) {
  const errors = {};

  if (!billingName || !billingName.trim()) {
    errors.billingName = 'Account holder name is required';
  }

  if (method === 'upi') {
    const trimmedUpi = (upiId || '').trim();
    if (!trimmedUpi) {
      errors.upiId = 'Enter your UPI ID (e.g. name@upi)';
    } else if (!/^[\w.-]+@[\w.-]+$/.test(trimmedUpi)) {
      errors.upiId = 'Enter a valid UPI ID format (e.g. user@okaxis)';
    }
  } else if (method === 'card') {
    const digits = (cardNumber || '').replace(/\s+/g, '');
    if (!/^\d{16}$/.test(digits)) {
      errors.cardNumber = 'Enter a valid 16-digit card number';
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test((expiry || '').trim())) {
      errors.expiry = 'Use MM/YY format';
    }
    if (!/^\d{3,4}$/.test((cvv || '').trim())) {
      errors.cvv = 'Enter 3 or 4 digit CVV';
    }
  }

  return errors;
}
