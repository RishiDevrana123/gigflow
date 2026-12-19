import { DEMO_CREDENTIALS } from '@/core/config/env';
import type { Observable, Observer } from '@/core/utils/observable';
import { fail, ok, type Result } from '@/core/utils/result';
import type { AppUser } from '../../../domain/entities/AppUser';
import type { AuthRepository } from '../../../domain/repositories/AuthRepository';
import {
  ObserveAuthState,
  SendPasswordReset,
  SignIn,
  SignUp,
} from '../../../domain/usecases/authUseCases';
import { AuthBloc, AuthStarted } from '../AuthBloc';
import {
  ForgotEmailChanged,
  ForgotPasswordBloc,
  ForgotPasswordEditRequested,
  ForgotPasswordSubmitted,
} from '../ForgotPasswordBloc';
import {
  SignInBloc,
  SignInDemoRequested,
  SignInEmailChanged,
  SignInPasswordChanged,
  SignInPasswordVisibilityToggled,
  SignInSubmitted,
} from '../SignInBloc';
import {
  SignUpBloc,
  SignUpConfirmChanged,
  SignUpEmailChanged,
  SignUpNameChanged,
  SignUpPasswordChanged,
  SignUpSubmitted,
} from '../SignUpBloc';

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

const user: AppUser = {
  id: 'user-1',
  email: 'demo@gigflow.app',
  displayName: 'Alex Morgan',
  photoUrl: null,
  createdAt: '2026-12-01T09:00:00.000Z',
};

const unused = async (): Promise<never> => {
  throw new Error('Not part of this test');
};

function createAuthRepository(overrides: Partial<AuthRepository> = {}): AuthRepository {
  return {
    authStateChanges: () => ({ subscribe: () => () => undefined }),
    getCurrentUser: () => null,
    signIn: () => unused(),
    signUp: () => unused(),
    signOut: async () => ok(undefined),
    sendPasswordReset: async () => ok(undefined),
    ...overrides,
  };
}

describe('AuthBloc', () => {
  it('starts unknown and follows the auth stream', async () => {
    let observer: Observer<AppUser | null> | null = null;
    const unsubscribe = jest.fn();
    const repository = createAuthRepository({
      authStateChanges: (): Observable<AppUser | null> => ({
        subscribe: (next) => {
          observer = next;
          return unsubscribe;
        },
      }),
    });

    const emit = (value: AppUser | null): void => {
      if (!observer) throw new Error('Auth stream was not subscribed');
      observer.next(value);
    };

    const bloc = new AuthBloc(new ObserveAuthState(repository));
    expect(bloc.state).toEqual({ status: 'unknown', user: null, error: null });

    bloc.add(new AuthStarted());
    await flush();

    emit(user);
    await flush();
    expect(bloc.state).toEqual({ status: 'authenticated', user, error: null });

    emit(null);
    await flush();
    expect(bloc.state).toEqual({ status: 'unauthenticated', user: null, error: null });

    await bloc.close();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('subscribes only once even if started repeatedly', async () => {
    const subscribe = jest.fn(() => () => undefined);
    const repository = createAuthRepository({
      authStateChanges: () => ({ subscribe }),
    });
    const bloc = new AuthBloc(new ObserveAuthState(repository));

    bloc.add(new AuthStarted());
    bloc.add(new AuthStarted());
    await flush();

    expect(subscribe).toHaveBeenCalledTimes(1);
  });

  it('falls back to unauthenticated when the auth stream errors', async () => {
    let observer: Observer<AppUser | null> | null = null;
    const repository = createAuthRepository({
      authStateChanges: () => ({
        subscribe: (next) => {
          observer = next;
          return () => undefined;
        },
      }),
    });
    const emit = (value: AppUser | null): void => {
      if (!observer) throw new Error('Auth stream was not subscribed');
      observer.next(value);
    };
    const failStream = (reason: unknown): void => {
      if (!observer) throw new Error('Auth stream was not subscribed');
      observer.error?.(reason);
    };
    const bloc = new AuthBloc(new ObserveAuthState(repository));

    bloc.add(new AuthStarted());
    await flush();
    emit(user);
    await flush();
    expect(bloc.state.status).toBe('authenticated');

    failStream(new Error('stream failed'));
    await flush();

    expect(bloc.state.status).toBe('unauthenticated');
    expect(bloc.state.user).toBeNull();
    expect(bloc.state.error).toMatch(/couldn’t restore your session/i);
  });
});

describe('SignInBloc', () => {
  it('validates before calling the backend', async () => {
    const signIn = jest.fn();
    const repository = createAuthRepository({ signIn });
    const bloc = new SignInBloc(new SignIn(repository));

    bloc.add(new SignInSubmitted());
    await flush();

    expect(bloc.state.errors).toEqual({
      email: 'Email is required',
      password: 'Password is required',
    });
    expect(bloc.state.errorMessage).toBeNull();
    expect(signIn).not.toHaveBeenCalled();
  });

  it('tracks input, clears field errors and toggles visibility', async () => {
    const bloc = new SignInBloc(new SignIn(createAuthRepository()));

    bloc.add(new SignInSubmitted());
    await flush();

    bloc.add(new SignInEmailChanged('alex@example.com'));
    await flush();
    expect(bloc.state.email).toBe('alex@example.com');
    expect(bloc.state.errors.email).toBeUndefined();
    expect(bloc.state.errors.password).toBe('Password is required');

    bloc.add(new SignInPasswordChanged('secret'));
    bloc.add(new SignInPasswordVisibilityToggled());
    await flush();
    expect(bloc.state.showPassword).toBe(true);
    expect(bloc.state.errors).toEqual({});

    bloc.add(new SignInPasswordVisibilityToggled());
    await flush();
    expect(bloc.state.showPassword).toBe(false);
  });

  it('signs in with a normalised email and leaves submitting state clean', async () => {
    const calls: [string, string][] = [];
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const repository = createAuthRepository({
      signIn: async (email, password): Promise<Result<AppUser>> => {
        calls.push([email, password]);
        await gate;
        return ok(user);
      },
    });
    const bloc = new SignInBloc(new SignIn(repository));

    bloc.add(new SignInEmailChanged('  Demo@GigFlow.app '));
    bloc.add(new SignInPasswordChanged('Demo@1234'));
    await flush();
    bloc.add(new SignInSubmitted());
    await flush();

    expect(bloc.state.isSubmitting).toBe(true);
    expect(calls).toEqual([['demo@gigflow.app', 'Demo@1234']]);

    release();
    await flush();
    await flush();
    expect(bloc.state).toMatchObject({
      isSubmitting: false,
      errorMessage: null,
      errors: {},
    });
  });

  it('shows backend failures and maps field-specific errors', async () => {
    const invalid = new SignInBloc(
      new SignIn(
        createAuthRepository({
          signIn: async () =>
            fail({
              code: 'invalid-credentials',
              message: 'Incorrect email or password. Please try again.',
            }),
        }),
      ),
    );

    invalid.add(new SignInEmailChanged('alex@example.com'));
    invalid.add(new SignInPasswordChanged('wrong-password'));
    invalid.add(new SignInSubmitted());
    await flush();

    expect(invalid.state).toMatchObject({
      isSubmitting: false,
      errorMessage: 'Incorrect email or password. Please try again.',
      errors: {},
    });

    const unknownEmail = new SignInBloc(
      new SignIn(
        createAuthRepository({
          signIn: async () =>
            fail({
              code: 'user-not-found',
              message: 'No account found for that email.',
              field: 'email',
            }),
        }),
      ),
    );
    unknownEmail.add(new SignInEmailChanged('nobody@example.com'));
    unknownEmail.add(new SignInPasswordChanged('Demo@1234'));
    unknownEmail.add(new SignInSubmitted());
    await flush();

    expect(unknownEmail.state.errorMessage).toBe('No account found for that email.');
    expect(unknownEmail.state.errors).toEqual({
      email: 'No account found for that email.',
    });
  });

  it('turns a thrown error into a friendly message', async () => {
    const bloc = new SignInBloc(
      new SignIn(
        createAuthRepository({
          signIn: async () => {
            throw new Error('network down');
          },
        }),
      ),
    );
    bloc.add(new SignInEmailChanged('alex@example.com'));
    bloc.add(new SignInPasswordChanged('Demo@1234'));
    bloc.add(new SignInSubmitted());
    await flush();

    expect(bloc.state.isSubmitting).toBe(false);
    expect(bloc.state.errorMessage).toBe('Something went wrong. Please try again.');
  });

  it('fills the demo credentials and signs in with one event', async () => {
    const signIn = jest.fn(async (): Promise<Result<AppUser>> => ok(user));
    const bloc = new SignInBloc(new SignIn(createAuthRepository({ signIn })));

    bloc.add(new SignInDemoRequested());
    await flush();
    await flush();

    expect(bloc.state.email).toBe(DEMO_CREDENTIALS.email);
    expect(bloc.state.password).toBe(DEMO_CREDENTIALS.password);
    expect(signIn).toHaveBeenCalledWith(
      DEMO_CREDENTIALS.email,
      DEMO_CREDENTIALS.password,
    );
    expect(bloc.state.isSubmitting).toBe(false);
  });
});

describe('SignUpBloc', () => {
  it('reports a password mismatch without calling the backend', async () => {
    const signUp = jest.fn();
    const bloc = new SignUpBloc(new SignUp(createAuthRepository({ signUp })));

    bloc.add(new SignUpNameChanged('Priya Sharma'));
    bloc.add(new SignUpEmailChanged('priya@example.com'));
    bloc.add(new SignUpPasswordChanged('Gigflow@2026'));
    bloc.add(new SignUpConfirmChanged('Gigflow@2025'));
    bloc.add(new SignUpSubmitted());
    await flush();

    expect(bloc.state.errors).toEqual({ confirmPassword: 'Passwords do not match' });
    expect(signUp).not.toHaveBeenCalled();
  });

  it('clears the confirm error when either password field changes', async () => {
    const bloc = new SignUpBloc(new SignUp(createAuthRepository()));
    bloc.add(new SignUpPasswordChanged('Gigflow@2026'));
    bloc.add(new SignUpConfirmChanged('nope'));
    bloc.add(new SignUpSubmitted());
    await flush();
    expect(bloc.state.errors.confirmPassword).toBeDefined();

    bloc.add(new SignUpPasswordChanged('Gigflow@2026'));
    await flush();
    expect(bloc.state.errors.confirmPassword).toBeUndefined();
  });

  it('creates an account with trimmed values', async () => {
    const calls: [string, string, string][] = [];
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const repository = createAuthRepository({
      signUp: async (displayName, email, password): Promise<Result<AppUser>> => {
        calls.push([displayName, email, password]);
        await gate;
        return ok({ ...user, displayName: 'Priya Sharma', email: 'priya@example.com' });
      },
    });
    const bloc = new SignUpBloc(new SignUp(repository));

    bloc.add(new SignUpNameChanged('  Priya Sharma '));
    bloc.add(new SignUpEmailChanged(' Priya@Example.com '));
    bloc.add(new SignUpPasswordChanged('Gigflow@2026'));
    bloc.add(new SignUpConfirmChanged('Gigflow@2026'));
    await flush();
    bloc.add(new SignUpSubmitted());
    await flush();

    expect(bloc.state.isSubmitting).toBe(true);
    expect(calls).toEqual([['Priya Sharma', 'priya@example.com', 'Gigflow@2026']]);

    release();
    await flush();
    await flush();
    expect(bloc.state).toMatchObject({
      isSubmitting: false,
      errors: {},
      errorMessage: null,
    });
  });

  it('attaches duplicate-email failures to the email field', async () => {
    const bloc = new SignUpBloc(
      new SignUp(
        createAuthRepository({
          signUp: async () =>
            fail({
              code: 'email-already-in-use',
              message: 'An account already exists with this email. Try signing in.',
              field: 'email',
            }),
        }),
      ),
    );
    bloc.add(new SignUpNameChanged('Alex Morgan'));
    bloc.add(new SignUpEmailChanged('demo@gigflow.app'));
    bloc.add(new SignUpPasswordChanged('Gigflow@2026'));
    bloc.add(new SignUpConfirmChanged('Gigflow@2026'));
    bloc.add(new SignUpSubmitted());
    await flush();

    expect(bloc.state.errors).toEqual({
      email: 'An account already exists with this email. Try signing in.',
    });
    expect(bloc.state.isSubmitting).toBe(false);
  });
});

describe('ForgotPasswordBloc', () => {
  it('validates the email before sending a reset link', async () => {
    const sendPasswordReset = jest.fn();
    const bloc = new ForgotPasswordBloc(
      new SendPasswordReset(createAuthRepository({ sendPasswordReset })),
    );

    bloc.add(new ForgotPasswordSubmitted());
    await flush();

    expect(bloc.state.error).toBe('Email is required');
    expect(bloc.state.isSent).toBe(false);
    expect(sendPasswordReset).not.toHaveBeenCalled();
  });

  it('marks the reset link as sent and supports editing again', async () => {
    const calls: string[] = [];
    const repository = createAuthRepository({
      sendPasswordReset: async (email) => {
        calls.push(email);
        return ok(undefined);
      },
    });
    const bloc = new ForgotPasswordBloc(new SendPasswordReset(repository));

    bloc.add(new ForgotEmailChanged('  Demo@GigFlow.app '));
    bloc.add(new ForgotPasswordSubmitted());
    await flush();

    expect(calls).toEqual(['demo@gigflow.app']);
    expect(bloc.state).toMatchObject({ isSubmitting: false, isSent: true, error: null });

    bloc.add(new ForgotPasswordEditRequested());
    await flush();
    expect(bloc.state.isSent).toBe(false);
  });

  it('shows the backend error when sending fails', async () => {
    const bloc = new ForgotPasswordBloc(
      new SendPasswordReset(
        createAuthRepository({
          sendPasswordReset: async () =>
            fail({ code: 'network', message: 'You appear to be offline.' }),
        }),
      ),
    );

    bloc.add(new ForgotEmailChanged('demo@gigflow.app'));
    bloc.add(new ForgotPasswordSubmitted());
    await flush();

    expect(bloc.state.isSent).toBe(false);
    expect(bloc.state.error).toBe('You appear to be offline.');
  });
});
