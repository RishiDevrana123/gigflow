/**
 * A small, dependency-free Bloc implementation for React Native.
 *
 * The assignment asks for Bloc/Riverpod. Both are Flutter packages, so the
 * Bloc pattern itself is ported here: typed events in, immutable states out,
 * sequential event processing, and a stream-like subscription that React
 * consumes through `useSyncExternalStore`.
 */
export type Emitter<State> = (state: State) => void;

export type BlocHandler<Event, State> = (
  event: Event,
  emit: Emitter<State>,
) => void | Promise<void>;

type EventConstructor<Event> = new (...args: never[]) => Event;

interface Registration<State> {
  type: new (...args: any[]) => unknown;
  handler: BlocHandler<any, State>;
}

export abstract class Bloc<Event, State> {
  private currentState: State;
  private readonly listeners = new Set<(state: State) => void>();
  private readonly registrations: Registration<State>[] = [];
  private readonly queue: Event[] = [];
  private processing = false;
  private isClosed = false;

  protected constructor(initialState: State) {
    this.currentState = initialState;
  }

  get state(): State {
    return this.currentState;
  }

  get closed(): boolean {
    return this.isClosed;
  }

  /** Registers a handler. The most recently registered handler wins. */
  protected on<E extends Event>(
    eventType: EventConstructor<E>,
    handler: BlocHandler<E, State>,
  ): void {
    this.registrations.push({
      type: eventType as new (...args: any[]) => unknown,
      handler: handler as BlocHandler<any, State>,
    });
  }

  /** Queues an event. Events are processed one at a time, in order. */
  add(event: Event): void {
    if (this.isClosed) return;
    this.queue.push(event);
    void this.drain();
  }

  private async drain(): Promise<void> {
    if (this.processing) return;
    this.processing = true;
    try {
      while (this.queue.length > 0 && !this.isClosed) {
        const event = this.queue.shift() as Event;
        const registration = [...this.registrations]
          .reverse()
          .find((entry) => event instanceof entry.type);
        if (!registration) continue;
        try {
          await registration.handler(event, (state) => this.emit(state));
        } catch (error) {
          this.onError(error, event);
        }
      }
    } finally {
      this.processing = false;
    }
  }

  protected emit(nextState: State): void {
    if (this.isClosed || Object.is(nextState, this.currentState)) return;
    this.currentState = nextState;
    for (const listener of [...this.listeners]) {
      try {
        listener(nextState);
      } catch (error) {
        console.warn('[Bloc] state listener failed', error);
      }
    }
  }

  /** Called when a handler throws. Override for reporting. */
  protected onError(error: unknown, _event: Event): void {
    console.error('[Bloc] unhandled event error', error);
  }

  subscribe(listener: (state: State) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  async close(): Promise<void> {
    this.isClosed = true;
    this.queue.length = 0;
    this.listeners.clear();
  }
}
