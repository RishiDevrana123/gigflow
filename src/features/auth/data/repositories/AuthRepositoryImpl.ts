import { fail, ok, type Result } from '@/core/utils/result';
import type { AppUser } from '../../domain/entities/AppUser';
import type { AuthRepository } from '../../domain/repositories/AuthRepository';
import type { AuthDataSource } from '../datasources/AuthDataSource';
import { mapAuthError } from '../mappers/mapAuthError';

export class AuthRepositoryImpl implements AuthRepository {
  constructor(private readonly dataSource: AuthDataSource) {}

  authStateChanges() {
    return this.dataSource.authStateChanges();
  }

  getCurrentUser(): AppUser | null {
    return this.dataSource.getCurrentUser();
  }

  async signIn(email: string, password: string): Promise<Result<AppUser>> {
    try {
      return ok(await this.dataSource.signIn(email, password));
    } catch (error) {
      return fail(mapAuthError(error));
    }
  }

  async signUp(
    displayName: string,
    email: string,
    password: string,
  ): Promise<Result<AppUser>> {
    try {
      return ok(
        await this.dataSource.signUp(displayName, email, password),
      );
    } catch (error) {
      return fail(mapAuthError(error));
    }
  }

  async signOut(): Promise<Result<void>> {
    try {
      await this.dataSource.signOut();
      return ok(undefined);
    } catch (error) {
      return fail(mapAuthError(error));
    }
  }

  async sendPasswordReset(email: string): Promise<Result<void>> {
    try {
      await this.dataSource.sendPasswordReset(email);
      return ok(undefined);
    } catch (error) {
      return fail(mapAuthError(error));
    }
  }
}
