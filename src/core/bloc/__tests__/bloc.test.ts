import { Bloc } from '../bloc';

class Increment {
  constructor(readonly amount = 1) {}
}

class Gated {
  constructor(readonly gate: Promise<void>) {}
}

class Explode {}

interface CounterState {
  readonly count: number;
  readonly log: readonly string[];
}

class CounterBloc extends Bloc<Increment | Gated | Explode, CounterState> {
  readonly errors: unknown[] = [];

  constructor() {
    super({ count: 0, log: [] });

    this.on(Increment, (event, emit) => {
      emit({
        count: this.state.count + event.amount,
        log: [...this.state.log, `+${event.amount}`],
      });
    });

    this.on(Gated, async (event, emit) => {
      emit({ ...this.state, log: [...this.state.log, 'start'] });
      await event.gate;
      emit({ ...this.state, log: [...this.state.log, 'end'] });
    });

    this.on(Explode, () => {
      throw new Error('boom');
    });
  }

  protected override onError(error: unknown): void {
    this.errors.push(error);
  }

  /** Test-only access to the protected `emit`. */
  forceCount(count: number): void {
    this.emit({ ...this.state, count });
  }

  forceState(state: CounterState): void {
    this.emit(state);
  }
}

class DuplicateHandlerBloc extends Bloc<Increment, number> {
  constructor() {
    super(0);
    this.on(Increment, () => this.emit(1));
    this.on(Increment, () => this.emit(2));
  }
}

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

describe('Bloc', () => {
  it('emits new state and skips identical states', () => {
    const bloc = new CounterBloc();
    const seen: number[] = [];
    const unsubscribe = bloc.subscribe((state) => seen.push(state.count));

    const one = { count: 1, log: [] };
    bloc.forceState(one);
    bloc.forceState(one); // Same reference: skipped.
    bloc.forceCount(2);

    expect(bloc.state.count).toBe(2);
    expect(seen).toEqual([1, 2]);

    unsubscribe();
    bloc.forceCount(3);
    expect(seen).toEqual([1, 2]);
    expect(bloc.state.count).toBe(3);
  });

  it('processes events one at a time in FIFO order', async () => {
    const bloc = new CounterBloc();
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });

    bloc.add(new Gated(gate));
    bloc.add(new Increment(5));
    bloc.add(new Increment(2));
    await flush();

    // Queued increments wait while the gated handler is still running.
    expect(bloc.state.log).toEqual(['start']);
    expect(bloc.state.count).toBe(0);

    release();
    await flush();
    await flush();

    expect(bloc.state.log).toEqual(['start', 'end', '+5', '+2']);
    expect(bloc.state.count).toBe(7);
  });

  it('routes thrown handler errors to onError and keeps processing', async () => {
    const bloc = new CounterBloc();
    bloc.add(new Explode());
    bloc.add(new Increment(3));
    await flush();

    expect(bloc.errors).toHaveLength(1);
    expect(bloc.errors[0]).toBeInstanceOf(Error);
    expect(bloc.state.count).toBe(3);
  });

  it('uses the most recently registered handler for an event type', async () => {
    const bloc = new DuplicateHandlerBloc();
    bloc.add(new Increment());
    await flush();
    expect(bloc.state).toBe(2);
  });

  it('ignores events and emits after close', async () => {
    const bloc = new CounterBloc();
    const listener = jest.fn();
    bloc.subscribe(listener);

    await bloc.close();
    bloc.add(new Increment(10));
    bloc.forceCount(99);
    await flush();

    expect(bloc.closed).toBe(true);
    expect(bloc.state.count).toBe(0);
    expect(listener).not.toHaveBeenCalled();
  });

  it('continues notifying other listeners when one throws', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const bloc = new CounterBloc();
    const healthy = jest.fn();

    bloc.subscribe(() => {
      throw new Error('listener failed');
    });
    bloc.subscribe(healthy);
    bloc.forceCount(4);

    expect(healthy).toHaveBeenCalledWith(expect.objectContaining({ count: 4 }));
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
