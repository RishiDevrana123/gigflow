import type { AppFailure } from '@/core/errors/failure';

/**
 * Lightweight Result type used at every layer boundary.
 *
 * Expected failures (wrong password, offline, validation) are values, not
 * thrown exceptions. This keeps the Bloc reducers total and easy to test.
 */
export type Result<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly failure: AppFailure };

export const ok = <T>(value: T): Result<T> => ({ ok: true, value });

export const fail = <T = never>(failure: AppFailure): Result<T> => ({
  ok: false,
  failure,
});

export function unwrap<T>(result: Result<T>): T {
  if (!result.ok) {
    throw new Error(result.failure.message);
  }
  return result.value;
}

export const mapResult = <T, U>(
  result: Result<T>,
  mapper: (value: T) => U,
): Result<U> => (result.ok ? ok(mapper(result.value)) : result);
