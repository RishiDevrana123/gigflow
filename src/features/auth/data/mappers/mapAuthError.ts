import type { AppFailure } from '@/core/errors/failure';

/**
 * Translates Firebase and demo-backend errors into human, actionable copy.
 * Keeping this in the data layer means UI code never branches on vendor codes.
 */
export function mapAuthError(error: unknown): AppFailure {
  const rawCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';
  const code = rawCode.replace(/^auth\//, '').replace(/^Firebase:\s*/i, '');

  switch (code) {
    case 'invalid-credential':
    case 'invalid-credentials':
    case 'wrong-password':
    case 'invalid-login-credentials':
      return {
        code: 'invalid-credentials',
        message: 'Incorrect email or password. Please try again.',
      };
    case 'user-not-found':
      return {
        code: 'user-not-found',
        message: 'No account found for that email. Check the address or sign up.',
        field: 'email',
      };
    case 'invalid-email':
      return {
        code: 'invalid-email',
        message: 'That email address doesn’t look valid.',
        field: 'email',
      };
    case 'email-already-in-use':
      return {
        code: 'email-already-in-use',
        message: 'An account already exists with this email. Try signing in.',
        field: 'email',
      };
    case 'weak-password':
      return {
        code: 'weak-password',
        message: 'Choose a stronger password with at least 8 characters.',
        field: 'password',
      };
    case 'too-many-requests':
      return {
        code: 'too-many-requests',
        message: 'Too many attempts. Please wait a minute and try again.',
      };
    case 'network-request-failed':
    case 'network':
      return {
        code: 'network',
        message: 'You appear to be offline. Check your connection and retry.',
      };
    case 'user-disabled':
      return {
        code: 'user-disabled',
        message: 'This account has been disabled. Please contact support.',
      };
    case 'operation-not-allowed':
      return {
        code: 'operation-not-allowed',
        message: 'Email sign-in is not enabled for this Firebase project.',
      };
    case 'permission-denied':
      return {
        code: 'permission-denied',
        message: 'You don’t have permission to do that.',
      };
    case 'unavailable':
      return {
        code: 'unavailable',
        message: 'The service is temporarily unavailable. Please retry.',
      };
    default:
      return {
        code: 'unknown',
        message: 'Something went wrong. Please try again.',
      };
  }
}
