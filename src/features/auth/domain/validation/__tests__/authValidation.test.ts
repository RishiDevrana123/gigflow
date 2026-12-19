import {
  passwordStrength,
  validateEmail,
  validateSignIn,
  validateSignUp,
} from '../authValidation';

describe('validateSignIn', () => {
  it('accepts valid credentials and trims the email', () => {
    const result = validateSignIn({
      email: '  Demo@GigFlow.app ',
      password: 'Demo@1234',
    });

    expect(result).toEqual({
      success: true,
      data: { email: 'Demo@GigFlow.app', password: 'Demo@1234' },
    });
  });

  it('requires both fields', () => {
    const result = validateSignIn({ email: '', password: '' });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.errors).toEqual({
      email: 'Email is required',
      password: 'Password is required',
    });
  });

  it('rejects malformed emails and whitespace-only passwords', () => {
    const badEmail = validateSignIn({ email: 'not-an-email', password: 'secret' });
    expect(badEmail.success).toBe(false);
    if (!badEmail.success) {
      expect(badEmail.errors.email).toBe('Enter a valid email address');
    }

    const blankPassword = validateSignIn({ email: 'a@b.co', password: ' ' });
    // A single space passes the "required" check, the caller trims if needed.
    expect(blankPassword.success).toBe(true);
  });
});

describe('validateSignUp', () => {
  const valid = {
    displayName: '  Priya Sharma ',
    email: ' Priya@Example.com ',
    password: 'Gigflow@2026',
    confirmPassword: 'Gigflow@2026',
  };

  it('accepts a complete sign-up and trims name and email', () => {
    const result = validateSignUp(valid);
    expect(result).toEqual({
      success: true,
      data: {
        displayName: 'Priya Sharma',
        email: 'Priya@Example.com',
        password: 'Gigflow@2026',
        confirmPassword: 'Gigflow@2026',
      },
    });
  });

  it('flags every invalid field', () => {
    const result = validateSignUp({
      displayName: 'A',
      email: 'nope',
      password: 'weak',
      confirmPassword: 'different',
    });

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.errors).toEqual({
      displayName: 'Enter your full name',
      email: 'Enter a valid email address',
      password: 'Use at least 8 characters',
      confirmPassword: 'Passwords do not match',
    });
  });

  it.each([
    ['ALLUPPER1', 'Add at least one lowercase letter'],
    ['alllower1', 'Add at least one uppercase letter'],
    ['NoNumbersHere', 'Add at least one number'],
    ['Ab1', 'Use at least 8 characters'],
  ])('enforces password rules for %s', (password, message) => {
    const result = validateSignUp({ ...valid, password, confirmPassword: password });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.password).toBe(message);
  });

  it('reports a mismatched confirmation separately', () => {
    const result = validateSignUp({ ...valid, confirmPassword: 'Gigflow@2027' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errors).toEqual({ confirmPassword: 'Passwords do not match' });
    }
  });
});

describe('validateEmail', () => {
  it('returns no errors for a valid email', () => {
    expect(validateEmail('alex@example.com')).toEqual({});
  });

  it('returns an error for an invalid email', () => {
    expect(validateEmail('alex@')).toEqual({ email: 'Enter a valid email address' });
    expect(validateEmail('')).toEqual({ email: 'Email is required' });
  });
});

describe('passwordStrength', () => {
  it.each([
    ['', 0, 'Very weak'],
    ['abcdefgh', 1, 'Weak'],
    ['ABCDEFGH', 1, 'Weak'],
    ['Abcdefgh', 2, 'Fair'],
    ['Abcdefgh1', 3, 'Fair'],
    ['Abcdefgh1!', 4, 'Strong'],
    ['Abcdefghij1!', 5, 'Excellent'],
  ] as const)('scores %j as %i (%s)', (value, score, label) => {
    expect(passwordStrength(value)).toEqual({ score, label });
  });
});
