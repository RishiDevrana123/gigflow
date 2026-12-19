import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import * as FirebaseAuth from 'firebase/auth';
import type { Auth, Persistence } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  type Firestore,
} from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { firebaseConfig, isFirebaseConfigured } from './env';

/**
 * The React Native entry point of `@firebase/auth` exposes
 * `getReactNativePersistence`, but the wrapper package's public TypeScript
 * surface does not declare it. Access it through a narrow, documented cast.
 */
type AuthModuleWithRNPersistence = typeof FirebaseAuth & {
  getReactNativePersistence?: (
    storage: typeof AsyncStorage,
  ) => Persistence;
};

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let firestoreInstance: Firestore | null = null;

function requireFirebase(): void {
  if (!isFirebaseConfigured) {
    throw new Error(
      'Firebase is not configured. Add EXPO_PUBLIC_FIREBASE_* values to .env or use demo mode.',
    );
  }
}

export function getFirebaseApp(): FirebaseApp {
  requireFirebase();
  if (!appInstance) {
    appInstance =
      getApps().length > 0 ? getApps()[0]! : initializeApp(firebaseConfig);
  }
  return appInstance;
}

export function getFirebaseAuth(): Auth {
  if (authInstance) return authInstance;
  const app = getFirebaseApp();
  const authModule = FirebaseAuth as AuthModuleWithRNPersistence;

  if (Platform.OS === 'web') {
    authInstance = FirebaseAuth.initializeAuth(app, {
      persistence: FirebaseAuth.browserLocalPersistence,
    });
  } else {
    const persistence = authModule.getReactNativePersistence?.(AsyncStorage);
    authInstance = persistence
      ? FirebaseAuth.initializeAuth(app, { persistence })
      : FirebaseAuth.getAuth(app);
  }

  return authInstance;
}

export function getFirebaseFirestore(): Firestore {
  if (firestoreInstance) return firestoreInstance;
  const app = getFirebaseApp();
  try {
    firestoreInstance = initializeFirestore(app, {
      experimentalAutoDetectLongPolling: true,
    });
  } catch {
    // Already initialized (Fast Refresh / multiple callers).
    firestoreInstance = getFirestore(app);
  }
  return firestoreInstance;
}
