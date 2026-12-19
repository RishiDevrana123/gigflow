import { Bloc } from './bloc';

/**
 * Cubit = a Bloc without events. Handy for small, synchronous slices such as
 * theme preferences or feedback messages.
 */
export abstract class Cubit<State> extends Bloc<never, State> {
  protected constructor(initialState: State) {
    super(initialState);
  }

  protected setState(nextState: State): void {
    this.emit(nextState);
  }
}
