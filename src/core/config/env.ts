/**
 * Public runtime configuration.
 *
 * Expo inlines `EXPO_PUBLIC_*` variables at bundle time. When Firebase is not
 * configured the app automatically runs against the local demo backend, which
 * makes the submission runnable with zero setup while still shipping a real
 * Firebase implementation.
 */
const read = (value: string | undefined): string => value?.trim() ?? '';

export const env = {
  firebaseApiKey: read(process.env.EXPO_PUBLIC_FIREBASE_API_KEY),
  firebaseAuthDomain: read(process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN),
  firebaseProjectId: read(process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID),
  firebaseStorageBucket: read(process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET),
  firebaseMessagingSenderId: read(
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  ),
  firebaseAppId: read(process.env.EXPO_PUBLIC_FIREBASE_APP_ID),
  forcedDataMode: read(process.env.EXPO_PUBLIC_DATA_MODE).toLowerCase(),
  appVersion: read(process.env.EXPO_PUBLIC_APP_VERSION) || '1.0.0',
} as const;

export const firebaseConfig = {
  apiKey: env.firebaseApiKey,
  authDomain: env.firebaseAuthDomain,
  projectId: env.firebaseProjectId,
  storageBucket: env.firebaseStorageBucket,
  messagingSenderId: env.firebaseMessagingSenderId,
  appId: env.firebaseAppId,
} as const;

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId,
);

export type DataMode = 'firebase' | 'demo';

export const dataMode: DataMode =
  env.forcedDataMode === 'demo'
    ? 'demo'
    : isFirebaseConfigured
      ? 'firebase'
      : 'demo';

export const DEMO_CREDENTIALS = {
  email: 'demo@gigflow.app',
  password: 'Demo@1234',
  displayName: 'Alex Morgan',
} as const;
