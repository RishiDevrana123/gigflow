export type Unsubscribe = () => void;

export interface Observer<T> {
  next: (value: T) => void;
  error?: (error: unknown) => void;
  complete?: () => void;
}

export interface Observable<T> {
  subscribe: (observer: Observer<T>) => Unsubscribe;
}

/**
 * Tiny push-based observable. It exists so the domain can describe streams
 * (`watchTasks`, `authStateChanges`) without importing Firebase or RxJS.
 */
export class BehaviorSubject<T> implements Observable<T> {
  private value: T;
  private readonly listeners = new Set<Observer<T>>();
  private closed = false;

  constructor(initialValue: T) {
    this.value = initialValue;
  }

  get(): T {
    return this.value;
  }

  next(value: T): void {
    if (this.closed) return;
    this.value = value;
    for (const observer of [...this.listeners]) {
      try {
        observer.next(value);
      } catch (error) {
        console.warn('[BehaviorSubject] listener failed', error);
      }
    }
  }

  subscribe(observer: Observer<T>, emitCurrent = true): Unsubscribe {
    this.listeners.add(observer);
    if (emitCurrent) observer.next(this.value);
    return () => {
      this.listeners.delete(observer);
    };
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    for (const observer of [...this.listeners]) {
      observer.complete?.();
    }
    this.listeners.clear();
  }
}

/** Adapts callback-style subscriptions (Firebase) to our Observable type. */
export function createObservable<T>(
  start: (
    next: (value: T) => void,
    error: (error: unknown) => void,
  ) => Unsubscribe,
): Observable<T> {
  return {
    subscribe(observer) {
      try {
        return start(observer.next, (error) => observer.error?.(error));
      } catch (error) {
        observer.error?.(error);
        return () => undefined;
      }
    },
  };
}
