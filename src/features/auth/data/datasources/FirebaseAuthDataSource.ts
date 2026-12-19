import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { getFirebaseAuth } from '@/core/config/firebase';
import { createObservable, type Observable } from '@/core/utils/observable';
import type { AppUser } from '../../domain/entities/AppUser';
import type { AuthDataSource } from './AuthDataSource';

const toAppUser = (user: User, fallbackName?: string): AppUser => {
  const email = user.email ?? '';
  return {
    id: user.uid,
    email,
    displayName:
      user.displayName?.trim() ||
      fallbackName?.trim() ||
      email.split('@')[0] ||
      'Gig worker',
    photoUrl: user.photoURL,
    createdAt: user.metadata.creationTime
      ? new Date(user.metadata.creationTime).toISOString()
      : null,
  };
};

export class FirebaseAuthDataSource implements AuthDataSource {
  private current: AppUser | null = null;

  constructor() {
    // Warm the SDK once so the first screen doesn't pay the cost.
    getFirebaseAuth();
  }

  authStateChanges(): Observable<AppUser | null> {
    const auth = getFirebaseAuth();
    return createObservable((next) =>
      onAuthStateChanged(auth, (user) => {
        this.current = user ? toAppUser(user) : null;
        next(this.current);
      }),
    );
  }

  getCurrentUser(): AppUser | null {
    return this.current;
  }

  async signIn(email: string, password: string): Promise<AppUser> {
    const credential = await signInWithEmailAndPassword(
      getFirebaseAuth(),
      email,
      password,
    );
    this.current = toAppUser(credential.user);
    return this.current;
  }

  async signUp(
    displayName: string,
    email: string,
    password: string,
  ): Promise<AppUser> {
    const credential = await createUserWithEmailAndPassword(
      getFirebaseAuth(),
      email,
      password,
    );
    try {
      await updateProfile(credential.user, { displayName });
    } catch (error) {
      // The account exists at this point; don't fail the sign-up because the
      // profile write hiccupped. The local fallback name still looks correct.
      console.warn('[Auth] Could not persist display name', error);
    }
    this.current = toAppUser(credential.user, displayName);
    return this.current;
  }

  async signOut(): Promise<void> {
    await firebaseSignOut(getFirebaseAuth());
    this.current = null;
  }

  async sendPasswordReset(email: string): Promise<void> {
    await sendPasswordResetEmail(getFirebaseAuth(), email);
  }
}
