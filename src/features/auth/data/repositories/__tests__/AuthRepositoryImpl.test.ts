import { BehaviorSubject, type Observable } from '@/core/utils/observable';
import type { AppUser } from '../../../domain/entities/AppUser';
import { AuthException } from '../../../domain/repositories/AuthRepository';
import type { AuthDataSource } from '../../datasources/AuthDataSource';
import { AuthRepositoryImpl } from '../AuthRepositoryImpl';

const user: AppUser = {
  id: 'user-1',
  email: 'demo@gigflow.app',
  displayName: 'Alex Morgan',
  photoUrl: null,
  createdAt: '2026-12-01T09:00:00.000Z',
};

const boom = (code: string, message: string) => {
  throw new AuthException(code as AuthException['code'], message);
};

describe('AuthRepositoryImpl', () => {
  it('delegates stream and current-user reads to the data source', () => {
    const subject = new BehaviorSubject<AppUser | null>(user);
    const dataSource: AuthDataSource = {
      authStateChanges: (): Observable<AppUser | null> => subject,
      getCurrentUser: () => user,
      signIn: () => Promise.reject(new Error('unused')),
      signUp: () => Promise.reject(new Error('unused')),
      signOut: () => Promise.resolve(),
      sendPasswordReset: () => Promise.resolve(),
    };
    const repository = new AuthRepositoryImpl(dataSource);

    expect(repository.getCurrentUser()).toBe(user);
    const seen: (AppUser | null)[] = [];
    repository.authStateChanges().subscribe({ next: (value) => seen.push(value) });
    expect(seen).toEqual([user]);
  });

  it('wraps successful sign-in and sign-up results', async () => {
    const signIn = jest.fn(async () => user);
    const signUp = jest.fn(async () => user);
    const repository = new AuthRepositoryImpl({
      authStateChanges: () => new BehaviorSubject<AppUser | null>(null),
      getCurrentUser: () => null,
      signIn,
      signUp,
      signOut: async () => undefined,
      sendPasswordReset: async () => undefined,
    });

    await expect(repository.signIn('demo@gigflow.app', 'Demo@1234')).resolves.toEqual({
      ok: true,
      value: user,
    });
    expect(signIn).toHaveBeenCalledWith('demo@gigflow.app', 'Demo@1234');

    await expect(repository.signUp('Alex Morgan', 'demo@gigflow.app', 'Demo@1234')).resolves.toEqual({
      ok: true,
      value: user,
    });
    expect(signUp).toHaveBeenCalledWith('Alex Morgan', 'demo@gigflow.app', 'Demo@1234');
  });

  it('maps thrown sign-in and sign-up errors into failures', async () => {
    const repository = new AuthRepositoryImpl({
      authStateChanges: () => new BehaviorSubject<AppUser | null>(null),
      getCurrentUser: () => null,
      signIn: async () => boom('invalid-credentials', 'Incorrect email or password.'),
      signUp: async () => boom('email-already-in-use', 'An account already exists.'),
      signOut: async () => undefined,
      sendPasswordReset: async () => undefined,
    });

    await expect(repository.signIn('a@b.co', 'x')).resolves.toEqual({
      ok: false,
      failure: {
        code: 'invalid-credentials',
        message: 'Incorrect email or password. Please try again.',
      },
    });

    await expect(repository.signUp('Alex', 'demo@gigflow.app', 'x')).resolves.toEqual({
      ok: false,
      failure: {
        code: 'email-already-in-use',
        message: 'An account already exists with this email. Try signing in.',
        field: 'email',
      },
    });
  });

  it('wraps sign-out and password reset results and maps their errors', async () => {
    const create = (overrides: Partial<AuthDataSource>): AuthRepositoryImpl =>
      new AuthRepositoryImpl({
        authStateChanges: () => new BehaviorSubject<AppUser | null>(null),
        getCurrentUser: () => null,
        signIn: async () => user,
        signUp: async () => user,
        signOut: async () => undefined,
        sendPasswordReset: async () => undefined,
        ...overrides,
      });

    await expect(create({}).signOut()).resolves.toEqual({ ok: true, value: undefined });
    await expect(create({}).sendPasswordReset('demo@gigflow.app')).resolves.toEqual({
      ok: true,
      value: undefined,
    });

    await expect(
      create({
        signOut: async () => boom('network-request-failed', 'offline'),
      }).signOut(),
    ).resolves.toEqual({
      ok: false,
      failure: {
        code: 'network',
        message: 'You appear to be offline. Check your connection and retry.',
      },
    });

    await expect(
      create({
        sendPasswordReset: async () => boom('too-many-requests', 'slow down'),
      }).sendPasswordReset('demo@gigflow.app'),
    ).resolves.toEqual({
      ok: false,
      failure: {
        code: 'too-many-requests',
        message: 'Too many attempts. Please wait a minute and try again.',
      },
    });
  });
});
