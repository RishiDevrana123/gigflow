import { mapAuthError } from '../mapAuthError';

const firebaseError = (code: string) => Object.assign(new Error(code), { code });

describe('mapAuthError', () => {
  it.each([
    ['auth/invalid-credential', 'invalid-credentials', 'Incorrect email or password. Please try again.', undefined],
    ['auth/invalid-credentials', 'invalid-credentials', 'Incorrect email or password. Please try again.', undefined],
    ['auth/wrong-password', 'invalid-credentials', 'Incorrect email or password. Please try again.', undefined],
    ['auth/invalid-login-credentials', 'invalid-credentials', 'Incorrect email or password. Please try again.', undefined],
    ['auth/user-not-found', 'user-not-found', 'No account found for that email. Check the address or sign up.', 'email'],
    ['auth/invalid-email', 'invalid-email', 'That email address doesn’t look valid.', 'email'],
    ['auth/email-already-in-use', 'email-already-in-use', 'An account already exists with this email. Try signing in.', 'email'],
    ['auth/weak-password', 'weak-password', 'Choose a stronger password with at least 8 characters.', 'password'],
    ['auth/too-many-requests', 'too-many-requests', 'Too many attempts. Please wait a minute and try again.', undefined],
    ['auth/network-request-failed', 'network', 'You appear to be offline. Check your connection and retry.', undefined],
    ['auth/user-disabled', 'user-disabled', 'This account has been disabled. Please contact support.', undefined],
    ['auth/operation-not-allowed', 'operation-not-allowed', 'Email sign-in is not enabled for this Firebase project.', undefined],
    ['permission-denied', 'permission-denied', 'You don’t have permission to do that.', undefined],
    ['unavailable', 'unavailable', 'The service is temporarily unavailable. Please retry.', undefined],
  ])('maps %s to %s', (code, failureCode, message, field) => {
    expect(mapAuthError(firebaseError(code))).toEqual({
      code: failureCode,
      message,
      field,
    });
  });

  it('handles demo data-source exceptions without a Firebase prefix', () => {
    expect(mapAuthError({ code: 'invalid-credentials', message: 'Incorrect email or password.' })).toEqual({
      code: 'invalid-credentials',
      message: 'Incorrect email or password. Please try again.',
      field: undefined,
    });
  });

  it('falls back to a safe generic message for unknown errors', () => {
    const expected = {
      code: 'unknown',
      message: 'Something went wrong. Please try again.',
      field: undefined,
    };
    expect(mapAuthError(new Error('unexpected'))).toEqual(expected);
    expect(mapAuthError(null)).toEqual(expected);
    expect(mapAuthError('boom')).toEqual(expected);
    expect(mapAuthError(firebaseError('auth/some-new-code'))).toEqual(expected);
  });
});
