import { failure } from '@/core/errors/failure';
import { fail, mapResult, ok, unwrap } from '../result';

describe('Result helpers', () => {
  it('builds success and failure values', () => {
    expect(ok(3)).toEqual({ ok: true, value: 3 });
    expect(fail({ code: 'not-found', message: 'Missing' })).toEqual({
      ok: false,
      failure: { code: 'not-found', message: 'Missing' },
    });
  });

  it('unwrap returns the value or throws the failure message', () => {
    expect(unwrap(ok('done'))).toBe('done');
    expect(() => unwrap(fail(failure('network', 'You are offline.')))).toThrow(
      'You are offline.',
    );
  });

  it('mapResult only transforms successful values', () => {
    expect(mapResult(ok(2), (value) => value * 3)).toEqual({ ok: true, value: 6 });
    const failed = fail<number>(failure('unknown', 'Nope'));
    expect(mapResult(failed, (value: number) => value * 3)).toBe(failed);
  });
});
