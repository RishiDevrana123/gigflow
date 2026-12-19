import { useEffect, useRef, useState } from 'react';
import type { Bloc } from './bloc';

/**
 * Creates a screen-scoped bloc and closes it on unmount.
 *
 * Disposal is deferred by one tick and cancelled when the effect re-runs,
 * which keeps the bloc alive through React StrictMode's double-invoke while
 * still releasing subscriptions when the screen is really gone.
 */
export function useOwnedBloc<T extends Bloc<any, any>>(factory: () => T): T {
  const [bloc] = useState(factory);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    return () => {
      closeTimer.current = setTimeout(() => {
        void bloc.close();
      }, 50);
    };
  }, [bloc]);

  return bloc;
}
