import { BehaviorSubject, createObservable } from '../observable';

describe('BehaviorSubject', () => {
  it('replays the current value to new subscribers', () => {
    const subject = new BehaviorSubject(1);
    const seen: number[] = [];
    subject.subscribe({ next: (value) => seen.push(value) });
    subject.next(2);
    expect(seen).toEqual([1, 2]);
    expect(subject.get()).toBe(2);
  });

  it('can skip the current value and stops delivering after unsubscribe', () => {
    const subject = new BehaviorSubject('a');
    const seen: string[] = [];
    const unsubscribe = subject.subscribe({ next: (value) => seen.push(value) }, false);

    expect(seen).toEqual([]);
    subject.next('b');
    unsubscribe();
    subject.next('c');

    expect(seen).toEqual(['b']);
    expect(subject.get()).toBe('c');
  });

  it('isolates a throwing listener from the rest', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const subject = new BehaviorSubject(0);
    const healthy = jest.fn();

    subject.subscribe(
      {
        next: () => {
          throw new Error('listener failed');
        },
      },
      false,
    );
    subject.subscribe({ next: healthy }, false);
    subject.next(1);

    expect(healthy).toHaveBeenCalledWith(1);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('completes observers on close and ignores later values', () => {
    const subject = new BehaviorSubject(0);
    const complete = jest.fn();
    const next = jest.fn();
    subject.subscribe({ next, complete });
    next.mockClear(); // Ignore the replayed initial value.

    subject.close();
    subject.next(5);

    expect(complete).toHaveBeenCalledTimes(1);
    expect(next).not.toHaveBeenCalled();
    expect(subject.get()).toBe(0);
  });
});

describe('createObservable', () => {
  it('adapts callback-based subscriptions', () => {
    let push: (value: number) => void = () => undefined;
    let fail: (error: unknown) => void = () => undefined;
    const teardown = jest.fn();
    const observable = createObservable<number>((next, error) => {
      push = next;
      fail = error;
      return teardown;
    });

    const next = jest.fn();
    const error = jest.fn();
    const unsubscribe = observable.subscribe({ next, error });

    push(1);
    fail(new Error('stream failed'));
    expect(next).toHaveBeenCalledWith(1);
    expect(error).toHaveBeenCalledWith(expect.any(Error));

    unsubscribe();
    expect(teardown).toHaveBeenCalledTimes(1);
  });

  it('forwards synchronous setup errors to the observer', () => {
    const observable = createObservable<number>(() => {
      throw new Error('no access');
    });
    const error = jest.fn();

    const unsubscribe = observable.subscribe({ next: jest.fn(), error });

    expect(error).toHaveBeenCalledWith(expect.any(Error));
    expect(typeof unsubscribe).toBe('function');
  });
});
