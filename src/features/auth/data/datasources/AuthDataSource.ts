import type { Observable } from '@/core/utils/observable';
import type { AppUser } from '../../domain/entities/AppUser';

export interface AuthDataSource {
  authStateChanges(): Observable<AppUser | null>;
  getCurrentUser(): AppUser | null;
  signIn(email: string, password: string): Promise<AppUser>;
  signUp(
    displayName: string,
    email: string,
    password: string,
  ): Promise<AppUser>;
  signOut(): Promise<void>;
  sendPasswordReset(email: string): Promise<void>;
}
