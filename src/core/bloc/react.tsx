import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import type { Bloc } from './bloc';

type AnyBloc = Bloc<any, any>;

const BlocScopeContext = createContext<ReadonlyMap<Function, AnyBloc>>(
  new Map(),
);

interface BlocProviderProps {
  blocs: readonly AnyBloc[];
  children: ReactNode;
  /** Set false for app-lifetime blocs owned by the root shell. */
  disposeOnUnmount?: boolean;
}

/**
 * Adds blocs to the nearest scope. Lookup is by constructor, so a screen can
 * provide its own `TaskFormBloc` without colliding with a root-level bloc.
 */
export function BlocProvider({
  blocs,
  children,
  disposeOnUnmount = true,
}: BlocProviderProps) {
  const parentScope = useContext(BlocScopeContext);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scope = useMemo(() => {
    const next = new Map(parentScope);
    for (const bloc of blocs) {
      next.set(bloc.constructor, bloc);
    }
    return next;
  }, [parentScope, blocs]);

  useEffect(() => {
    // Cancel a pending dispose from a StrictMode double-invoke.
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    return () => {
      if (!disposeOnUnmount) return;
      closeTimer.current = setTimeout(() => {
        for (const bloc of blocs) {
          void bloc.close();
        }
      }, 50);
    };
  }, [blocs, disposeOnUnmount]);

  return (
    <BlocScopeContext.Provider value={scope}>
      {children}
    </BlocScopeContext.Provider>
  );
}

export function useBloc<T extends AnyBloc>(
  blocType: abstract new (...args: any[]) => T,
): T {
  const scope = useContext(BlocScopeContext);
  const bloc = scope.get(blocType);
  if (!bloc) {
    throw new Error(
      `No ${blocType.name} found in the current BlocScope. Wrap the screen in <BlocProvider>.`,
    );
  }
  return bloc as T;
}

/** Subscribes a component to a bloc's state. */
export function useBlocState<State>(bloc: Bloc<any, State>): State {
  return useSyncExternalStore(
    (onStoreChange) => bloc.subscribe(onStoreChange),
    () => bloc.state,
    () => bloc.state,
  );
}

interface BlocBuilderProps<State> {
  bloc: Bloc<any, State>;
  builder: (state: State) => ReactNode;
}

export function BlocBuilder<State>({ bloc, builder }: BlocBuilderProps<State>) {
  const state = useBlocState(bloc);
  return <>{builder(state)}</>;
}

interface BlocListenerProps<State> {
  bloc: Bloc<any, State>;
  listener: (state: State, previous: State | null) => void;
  listenWhen?: (state: State, previous: State | null) => boolean;
  fireOnMount?: boolean;
  children?: ReactNode;
}

/** Runs a side effect when state changes (snackbars, navigation, dialogs). */
export function BlocListener<State>({
  bloc,
  listener,
  listenWhen,
  fireOnMount = false,
  children,
}: BlocListenerProps<State>) {
  const state = useBlocState(bloc);
  const previousRef = useRef<State | null>(null);
  const handledRef = useRef<State | null>(null);
  const listenerRef = useRef(listener);
  const listenWhenRef = useRef(listenWhen);

  // Keep the latest callbacks without re-subscribing the listener effect.
  useEffect(() => {
    listenerRef.current = listener;
    listenWhenRef.current = listenWhen;
  });

  useEffect(() => {
    if (Object.is(handledRef.current, state)) return;
    const previous = previousRef.current;
    const isFirst = previous === null;
    handledRef.current = state;
    previousRef.current = state;
    if (isFirst && !fireOnMount) return;
    if (listenWhenRef.current && !listenWhenRef.current(state, previous)) {
      return;
    }
    listenerRef.current(state, previous);
  }, [state, fireOnMount]);

  return <>{children}</>;
}
