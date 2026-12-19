import { Bloc } from '@/core/bloc/bloc';
import type { AppUser } from '../../domain/entities/AppUser';
import type { ObserveAuthState } from '../../domain/usecases/authUseCases';

export type AuthStatus = 'unknown' | 'authenticated' | 'unauthenticated';

export interface AuthState {
  readonly status: AuthStatus;
  readonly user: AppUser | null;
  readonly error: string | null;
}

export class AuthStarted {}

export class AuthSessionChanged {
  constructor(readonly user: AppUser | null) {}
}

export class AuthStreamFailed {
  constructor(readonly message: string) {}
}

export type AuthEvent = AuthStarted | AuthSessionChanged | AuthStreamFailed;

const initialState: AuthState = {
  status: 'unknown',
  user: null,
  error: null,
};

/**
 * Owns the session lifecycle. The UI derives guards from this bloc, so signing
 * out anywhere instantly removes protected routes from the navigator.
 */
export class AuthBloc extends Bloc<AuthEvent, AuthState> {
  private unsubscribe: (() => void) | null = null;
  private started = false;

  constructor(private readonly observeAuthState: ObserveAuthState) {
    super(initialState);

    this.on(AuthStarted, (_event, _emit) => {
      if (this.started) return;
      this.started = true;
      this.unsubscribe = this.observeAuthState.execute().subscribe({
        next: (user) => this.add(new AuthSessionChanged(user)),
        error: () =>
          this.add(
            new AuthStreamFailed(
              'We couldn’t restore your session. Please sign in again.',
            ),
          ),
      });
    });

    this.on(AuthSessionChanged, (event, emit) => {
      emit({
        status: event.user ? 'authenticated' : 'unauthenticated',
        user: event.user,
        error: null,
      });
    });

    this.on(AuthStreamFailed, (event, emit) => {
      emit({
        status: 'unauthenticated',
        user: null,
        error: event.message,
      });
    });
  }

  override async close(): Promise<void> {
    this.unsubscribe?.();
    this.unsubscribe = null;
    await super.close();
  }
}
