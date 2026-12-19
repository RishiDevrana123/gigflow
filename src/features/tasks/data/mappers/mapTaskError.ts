import type { AppFailure } from '@/core/errors/failure';

export function mapTaskError(error: unknown): AppFailure {
  const rawCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';
  const code = rawCode.replace(/^auth\//, '');

  switch (code) {
    case 'not-found':
      return {
        code: 'not-found',
        message: 'This task no longer exists. It may have been deleted.',
      };
    case 'permission-denied':
      return {
        code: 'permission-denied',
        message: 'You don’t have permission to change this task.',
      };
    case 'unavailable':
      return {
        code: 'unavailable',
        message: 'The service is temporarily unavailable. Please retry.',
      };
    case 'network':
    case 'network-request-failed':
    case 'failed-precondition':
      return {
        code: 'network',
        message: 'Couldn’t reach the server. Check your connection and retry.',
      };
    case 'unauthenticated':
      return {
        code: 'permission-denied',
        message: 'Your session expired. Please sign in again.',
      };
    case 'validation':
      return {
        code: 'validation',
        message:
          error instanceof Error
            ? error.message
            : 'Please check the task details and try again.',
      };
    default:
      return {
        code: 'unknown',
        message: 'Couldn’t save that change. Please try again.',
      };
  }
}
