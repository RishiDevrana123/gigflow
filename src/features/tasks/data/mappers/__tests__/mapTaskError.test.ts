import { mapTaskError } from '../mapTaskError';

const coded = (code: string, message = code) =>
  Object.assign(new Error(message), { code });

describe('mapTaskError', () => {
  it.each([
    ['not-found', 'not-found', 'This task no longer exists. It may have been deleted.'],
    ['permission-denied', 'permission-denied', 'You don’t have permission to change this task.'],
    ['unavailable', 'unavailable', 'The service is temporarily unavailable. Please retry.'],
    ['network', 'network', 'Couldn’t reach the server. Check your connection and retry.'],
    ['network-request-failed', 'network', 'Couldn’t reach the server. Check your connection and retry.'],
    ['failed-precondition', 'network', 'Couldn’t reach the server. Check your connection and retry.'],
    ['unauthenticated', 'permission-denied', 'Your session expired. Please sign in again.'],
  ])('maps %s to %s', (code, failureCode, message) => {
    expect(mapTaskError(coded(code))).toEqual({ code: failureCode, message });
  });

  it('keeps validation messages from the thrown error', () => {
    expect(mapTaskError(coded('validation', 'Title is too long.'))).toEqual({
      code: 'validation',
      message: 'Title is too long.',
    });
    expect(mapTaskError({ code: 'validation' })).toEqual({
      code: 'validation',
      message: 'Please check the task details and try again.',
    });
  });

  it('falls back to a safe generic message', () => {
    expect(mapTaskError(new Error('socket hang up'))).toEqual({
      code: 'unknown',
      message: 'Couldn’t save that change. Please try again.',
    });
    expect(mapTaskError(undefined)).toEqual({
      code: 'unknown',
      message: 'Couldn’t save that change. Please try again.',
    });
  });
});
