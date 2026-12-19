/**
 * Domain-level failure representation.
 *
 * Data sources translate vendor-specific errors (Firebase, AsyncStorage, …)
 * into these stable codes so the presentation layer never has to know which
 * backend is running.
 */
export type FailureCode =
  | 'invalid-credentials'
  | 'email-already-in-use'
  | 'weak-password'
  | 'user-not-found'
  | 'invalid-email'
  | 'user-disabled'
  | 'operation-not-allowed'
  | 'too-many-requests'
  | 'network'
  | 'validation'
  | 'not-found'
  | 'permission-denied'
  | 'unavailable'
  | 'unknown';

export interface AppFailure {
  readonly code: FailureCode;
  readonly message: string;
  /** Optional form field this failure belongs to. */
  readonly field?: string;
}

export const failure = (
  code: FailureCode,
  message: string,
  field?: string,
): AppFailure => ({ code, message, field });

export const isAppFailure = (value: unknown): value is AppFailure =>
  typeof value === 'object' &&
  value !== null &&
  'code' in value &&
  'message' in value;
