import type { AppFailure } from '@/core/errors/failure';
import type { Observable } from '@/core/utils/observable';
import type { Result } from '@/core/utils/result';
import type { AppUser } from '../entities/AppUser';

export interface AuthRepository {
  authStateChanges(): Observable<AppUser | null>;
  getCurrentUser(): AppUser | null;
  signIn(email: string, password: string): Promise<Result<AppUser>>;
  signUp(
    displayName: string,
    email: string,
    password: string,
  ): Promise<Result<AppUser>>;
  signOut(): Promise<Result<void>>;
  sendPasswordReset(email: string): Promise<Result<void>>;
}

export class AuthException extends Error {
  constructor(
    readonly code: AppFailure['code'],
    message: string,
  ) {
    super(message);
    this.name = 'AuthException';
  }
}
