import * as Crypto from 'expo-crypto';
import { DEMO_CREDENTIALS } from '@/core/config/env';
import type { JsonStore } from '@/core/storage/keyValueStore';
import {
  BehaviorSubject,
  type Observable,
  type Unsubscribe,
} from '@/core/utils/observable';
import { delay } from '@/core/utils/id';
import type { AppUser } from '../../domain/entities/AppUser';
import { AuthException } from '../../domain/repositories/AuthRepository';
import type { AuthDataSource } from './AuthDataSource';

interface DemoUserRecord {
  id: string;
  email: string;
  displayName: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

interface DemoAuthDb {
  users: DemoUserRecord[];
}

const DB_KEY = '@gigflow/demo/auth/v1';
const SESSION_KEY = '@gigflow/demo/session/v1';

const hashPassword = (salt: string, password: string): Promise<string> =>
  Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${password}`,
  );

const toAppUser = (record: DemoUserRecord): AppUser => ({
  id: record.id,
  email: record.email,
  displayName: record.displayName,
  photoUrl: null,
  createdAt: record.createdAt,
});

/**
 * Fully local auth backend used when Firebase env vars are absent (and for the
 * reviewer-friendly demo). Passwords are salted + SHA-256 hashed; sessions are
 * persisted so the app restores across reloads.
 */
export class DemoAuthDataSource implements AuthDataSource {
  private readonly subject = new BehaviorSubject<AppUser | null>(null);
  private readonly ready: Promise<void>;
  private current: AppUser | null = null;
  private db: DemoAuthDb = { users: [] };

  constructor(private readonly store: JsonStore) {
    this.ready = this.bootstrap();
  }

  private async bootstrap(): Promise<void> {
    const existing = await this.store.get<DemoAuthDb>(DB_KEY);
    this.db = existing ?? { users: [] };

    if (this.db.users.length === 0) {
      const salt = Crypto.randomUUID();
      this.db.users.push({
        id: Crypto.randomUUID(),
        email: DEMO_CREDENTIALS.email,
        displayName: DEMO_CREDENTIALS.displayName,
        salt,
        passwordHash: await hashPassword(salt, DEMO_CREDENTIALS.password),
        createdAt: new Date().toISOString(),
      });
      await this.store.set(DB_KEY, this.db);
    }

    const sessionUserId = await this.store.get<string>(SESSION_KEY);
    const record = this.db.users.find((user) => user.id === sessionUserId);
    this.current = record ? toAppUser(record) : null;
    this.subject.next(this.current);
  }

  authStateChanges(): Observable<AppUser | null> {
    return {
      subscribe: (observer) => {
        let unsubscribe: Unsubscribe = () => undefined;
        let cancelled = false;
        void this.ready.then(() => {
          if (cancelled) return;
          unsubscribe = this.subject.subscribe(observer);
        });
        return () => {
          cancelled = true;
          unsubscribe();
        };
      },
    };
  }

  getCurrentUser(): AppUser | null {
    return this.current;
  }

  async signIn(email: string, password: string): Promise<AppUser> {
    await this.ready;
    await delay(320);
    const normalized = email.trim().toLowerCase();
    const record = this.db.users.find((user) => user.email === normalized);
    if (!record) {
      throw new AuthException(
        'invalid-credentials',
        'Incorrect email or password.',
      );
    }
    const passwordHash = await hashPassword(record.salt, password);
    if (passwordHash !== record.passwordHash) {
      throw new AuthException(
        'invalid-credentials',
        'Incorrect email or password.',
      );
    }
    await this.startSession(record);
    return toAppUser(record);
  }

  async signUp(
    displayName: string,
    email: string,
    password: string,
  ): Promise<AppUser> {
    await this.ready;
    await delay(420);
    const normalized = email.trim().toLowerCase();
    if (this.db.users.some((user) => user.email === normalized)) {
      throw new AuthException(
        'email-already-in-use',
        'An account already exists with this email.',
      );
    }
    const salt = Crypto.randomUUID();
    const record: DemoUserRecord = {
      id: Crypto.randomUUID(),
      email: normalized,
      displayName: displayName.trim(),
      salt,
      passwordHash: await hashPassword(salt, password),
      createdAt: new Date().toISOString(),
    };
    this.db.users.push(record);
    await this.store.set(DB_KEY, this.db);
    await this.startSession(record);
    return toAppUser(record);
  }

  async signOut(): Promise<void> {
    await this.ready;
    await this.store.remove(SESSION_KEY);
    this.current = null;
    this.subject.next(null);
  }

  async sendPasswordReset(email: string): Promise<void> {
    await this.ready;
    await delay(360);
    // Don't reveal whether an account exists (matches Firebase's behaviour).
    if (!email.trim()) {
      throw new AuthException('invalid-email', 'Email is required.');
    }
  }

  private async startSession(record: DemoUserRecord): Promise<void> {
    await this.store.set(SESSION_KEY, record.id);
    this.current = toAppUser(record);
    this.subject.next(this.current);
  }
}
