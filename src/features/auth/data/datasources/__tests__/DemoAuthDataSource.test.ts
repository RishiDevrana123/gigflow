import { DEMO_CREDENTIALS } from '@/core/config/env';
import { MemoryStore } from '@/core/storage/memoryStore';
import { JsonStore } from '@/core/storage/keyValueStore';
import type { AppUser } from '../../../domain/entities/AppUser';
import { AuthRepositoryImpl } from '../../repositories/AuthRepositoryImpl';
import { DemoAuthDataSource } from '../DemoAuthDataSource';

// expo-crypto is a native module; back it with Node's crypto for deterministic tests.
jest.mock('expo-crypto', () => {
  const nodeCrypto = jest.requireActual<typeof import('node:crypto')>('node:crypto');
  return {
    CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
    digestStringAsync: async (_algorithm: string, data: string) =>
      nodeCrypto.createHash('sha256').update(data).digest('hex'),
    randomUUID: () => nodeCrypto.randomUUID(),
  };
});

const waitFor = async (
  predicate: () => boolean,
  timeoutMs = 3000,
): Promise<void> => {
  const startedAt = Date.now();
  while (!predicate()) {
    if (Date.now() - startedAt > timeoutMs) {
      throw new Error('Timed out waiting for condition');
    }
    await new Promise<void>((resolve) => setTimeout(resolve, 15));
  }
};

const observe = (source: DemoAuthDataSource) => {
  const seen: (AppUser | null)[] = [];
  const unsubscribe = source.authStateChanges().subscribe({
    next: (user) => seen.push(user),
  });
  return { seen, latest: () => seen.at(-1), unsubscribe };
};

jest.setTimeout(15000);

describe('DemoAuthDataSource', () => {
  it('seeds the demo account and signs in with the documented credentials', async () => {
    const store = new MemoryStore();
    const source = new DemoAuthDataSource(new JsonStore(store));
    const stream = observe(source);
    await waitFor(() => stream.seen.length > 0);
    expect(stream.latest()).toBeNull();

    const user = await source.signIn(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);

    expect(user).toMatchObject({
      email: DEMO_CREDENTIALS.email,
      displayName: DEMO_CREDENTIALS.displayName,
      photoUrl: null,
    });
    expect(user.id).toBeTruthy();
    expect(source.getCurrentUser()).toEqual(user);
    await waitFor(() => stream.latest()?.id === user.id);

    // Passwords are stored as salted hashes, never as plain text.
    const raw = Object.values(store.snapshot()).join('\n');
    expect(raw).not.toContain(DEMO_CREDENTIALS.password);
    expect(raw).toContain('demo@gigflow.app');
    expect(raw).toMatch(/"passwordHash":"[0-9a-f]{64}"/);
    expect(raw).toMatch(/"salt":"[0-9a-f-]{36}"/);
    stream.unsubscribe();
  });

  it('restores a persisted session on the next launch', async () => {
    const store = new MemoryStore();
    const first = new DemoAuthDataSource(new JsonStore(store));
    const signedIn = await first.signIn(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);

    const second = new DemoAuthDataSource(new JsonStore(store));
    const stream = observe(second);
    await waitFor(() => stream.seen.some((value) => value !== null));

    expect(second.getCurrentUser()).toEqual(signedIn);
    expect(stream.latest()).toEqual(signedIn);
    stream.unsubscribe();
  });

  it('rejects wrong passwords and unknown emails without creating a session', async () => {
    const source = new DemoAuthDataSource(new JsonStore(new MemoryStore()));

    await expect(source.signIn(DEMO_CREDENTIALS.email, 'Wrong@1234')).rejects.toMatchObject({
      name: 'AuthException',
      code: 'invalid-credentials',
      message: 'Incorrect email or password.',
    });
    await expect(
      source.signIn('nobody@gigflow.app', DEMO_CREDENTIALS.password),
    ).rejects.toMatchObject({ code: 'invalid-credentials' });
    expect(source.getCurrentUser()).toBeNull();
  });

  it('signs up new users, normalises input and blocks duplicate emails', async () => {
    const source = new DemoAuthDataSource(new JsonStore(new MemoryStore()));

    const created = await source.signUp(
      '  Priya Sharma ',
      ' Priya@Example.com ',
      'Gigflow@2026',
    );
    expect(created).toMatchObject({
      displayName: 'Priya Sharma',
      email: 'priya@example.com',
    });
    expect(source.getCurrentUser()?.id).toBe(created.id);

    await expect(
      source.signUp('Someone Else', 'PRIYA@example.com', 'Gigflow@2026'),
    ).rejects.toMatchObject({
      name: 'AuthException',
      code: 'email-already-in-use',
    });

    await source.signOut();
    expect(source.getCurrentUser()).toBeNull();

    const signedIn = await source.signIn('priya@example.com', 'Gigflow@2026');
    expect(signedIn.id).toBe(created.id);
  });

  it('rejects insecure legacy sign-ups through the repository mapper', async () => {
    const repository = new AuthRepositoryImpl(
      new DemoAuthDataSource(new JsonStore(new MemoryStore())),
    );

    const duplicate = await repository.signUp(
      'Another Alex',
      DEMO_CREDENTIALS.email,
      'Gigflow@2026',
    );
    expect(duplicate).toEqual({
      ok: false,
      failure: {
        code: 'email-already-in-use',
        message: 'An account already exists with this email. Try signing in.',
        field: 'email',
      },
    });

    const wrongPassword = await repository.signIn(DEMO_CREDENTIALS.email, 'nope');
    expect(wrongPassword.ok).toBe(false);
    if (!wrongPassword.ok) {
      expect(wrongPassword.failure.code).toBe('invalid-credentials');
      expect(wrongPassword.failure.message).toMatch(/incorrect email or password/i);
    }
  });

  it('accepts password reset requests for any email and rejects blanks', async () => {
    const source = new DemoAuthDataSource(new JsonStore(new MemoryStore()));

    await expect(source.sendPasswordReset('   ')).rejects.toMatchObject({
      code: 'invalid-email',
    });
    await expect(source.sendPasswordReset('demo@gigflow.app')).resolves.toBeUndefined();
  });
});
