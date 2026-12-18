import {
  validateLoginForm,
  validateSignupForm,
  getPasswordStrength,
  validateCheckoutForm,
} from '../utils/validation';
import {
  formatTime,
  parseDurationToSeconds,
  formatTotalDuration,
  getGreeting,
} from '../utils/formatters';

describe('Validation utilities', () => {
  test('validateLoginForm catches invalid email and short password', () => {
    const errors = validateLoginForm({ email: 'not-an-email', password: '123' });
    expect(errors.email).toBe('Enter a valid email address');
    expect(errors.password).toBe('Password must be at least 6 characters');
  });

  test('validateSignupForm catches mismatched passwords and missing name', () => {
    const errors = validateSignupForm({
      name: '',
      email: 'test@wavify.app',
      password: 'secret123',
      confirmPassword: 'different',
      acceptTerms: true,
    });
    expect(errors.name).toBe('Full name is required');
    expect(errors.confirmPassword).toBe('Passwords do not match');
  });

  test('getPasswordStrength rates strong passwords higher than weak ones', () => {
    expect(getPasswordStrength('123456').score).toBe(1);
    expect(getPasswordStrength('StrongPass1!').score).toBe(4);
  });

  test('validateCheckoutForm validates UPI and Card inputs', () => {
    expect(
      validateCheckoutForm({ method: 'upi', upiId: 'badupi', billingName: 'Aarav' }).upiId
    ).toBeDefined();

    expect(
      validateCheckoutForm({
        method: 'upi',
        upiId: 'aarav@okaxis',
        billingName: 'Aarav',
      })
    ).toEqual({});

    expect(
      validateCheckoutForm({
        method: 'card',
        cardNumber: '123',
        expiry: '99/99',
        cvv: '1',
        billingName: 'Aarav',
      })
    ).toHaveProperty('cardNumber');
  });
});

describe('Formatter utilities', () => {
  test('formatTime formats seconds cleanly', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(125)).toBe('2:05');
  });

  test('parseDurationToSeconds and formatTotalDuration compute runtimes', () => {
    const total = parseDurationToSeconds('3:30') + parseDurationToSeconds('2:45');
    expect(total).toBe(375);
    expect(formatTotalDuration(total)).toBe('6 min 15 sec');
  });

  test('getGreeting returns time-appropriate greeting', () => {
    expect(getGreeting(new Date(2026, 0, 1, 9))).toBe('Good morning');
    expect(getGreeting(new Date(2026, 0, 1, 14))).toBe('Good afternoon');
    expect(getGreeting(new Date(2026, 0, 1, 20))).toBe('Good evening');
  });
});
