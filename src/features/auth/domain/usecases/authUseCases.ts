import type { Observable } from '@/core/utils/observable';
import type { Result } from '@/core/utils/result';
import type { AppUser } from '../entities/AppUser';
import type { AuthRepository } from '../repositories/AuthRepository';

export class SignIn {
  constructor(private readonly repository: AuthRepository) {}

  execute(email: string, password: string): Promise<Result<AppUser>> {
    return this.repository.signIn(email.trim().toLowerCase(), password);
  }
}

export class SignUp {
  constructor(private readonly repository: AuthRepository) {}

  execute(
    displayName: string,
    email: string,
    password: string,
  ): Promise<Result<AppUser>> {
    return this.repository.signUp(
      displayName.trim(),
      email.trim().toLowerCase(),
      password,
    );
  }
}

export class SignOut {
  constructor(private readonly repository: AuthRepository) {}

  execute(): Promise<Result<void>> {
    return this.repository.signOut();
  }
}

export class SendPasswordReset {
  constructor(private readonly repository: AuthRepository) {}

  execute(email: string): Promise<Result<void>> {
    return this.repository.sendPasswordReset(email.trim().toLowerCase());
  }
}

export class ObserveAuthState {
  constructor(private readonly repository: AuthRepository) {}

  execute(): Observable<AppUser | null> {
    return this.repository.authStateChanges();
  }
}

export class GetCurrentUser {
  constructor(private readonly repository: AuthRepository) {}

  execute(): AppUser | null {
    return this.repository.getCurrentUser();
  }
}
