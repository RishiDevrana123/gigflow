import {
  MD3DarkTheme,
  MD3LightTheme,
  configureFonts,
  type MD3Theme,
} from 'react-native-paper';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import {
  Fraunces_400Regular,
  Fraunces_600SemiBold,
  Fraunces_600SemiBold_Italic,
  Fraunces_700Bold,
} from '@expo-google-fonts/fraunces';
import {
  SpaceMono_400Regular,
  SpaceMono_700Bold,
} from '@expo-google-fonts/space-mono';
import { palette } from './tokens';

export const fontAssets = {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  Fraunces_400Regular,
  Fraunces_600SemiBold,
  Fraunces_600SemiBold_Italic,
  Fraunces_700Bold,
  SpaceMono_400Regular,
  SpaceMono_700Bold,
};

/**
 * Three voices, each with a job:
 * — Fraunces (serif) for headlines and numbers: warm, editorial, human.
 * — Plus Jakarta Sans for UI copy: quiet and highly legible.
 * — Space Mono for labels and data: the field-note / dispatch-ticket voice.
 */
export const fontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
  display: 'Fraunces_600SemiBold',
  displayBold: 'Fraunces_700Bold',
  displayItalic: 'Fraunces_600SemiBold_Italic',
  displayRegular: 'Fraunces_400Regular',
  mono: 'SpaceMono_400Regular',
  monoBold: 'SpaceMono_700Bold',
} as const;

const baseFonts = configureFonts();

/**
 * Paper's MD3 type scale with the GigFlow voices. Each weight is a separately
 * loaded face, which behaves consistently on Android and web.
 */
export const appFonts: MD3Theme['fonts'] = {
  ...baseFonts,
  displayLarge: { ...baseFonts.displayLarge, fontFamily: fontFamily.displayBold, fontWeight: '700', letterSpacing: -1.4 },
  displayMedium: { ...baseFonts.displayMedium, fontFamily: fontFamily.displayBold, fontWeight: '700', letterSpacing: -1.2 },
  displaySmall: { ...baseFonts.displaySmall, fontFamily: fontFamily.display, fontWeight: '600', letterSpacing: -1 },
  headlineLarge: { ...baseFonts.headlineLarge, fontFamily: fontFamily.display, fontWeight: '600', letterSpacing: -0.8 },
  headlineMedium: { ...baseFonts.headlineMedium, fontFamily: fontFamily.display, fontWeight: '600', letterSpacing: -0.7 },
  headlineSmall: { ...baseFonts.headlineSmall, fontFamily: fontFamily.display, fontWeight: '600', letterSpacing: -0.5 },
  titleLarge: { ...baseFonts.titleLarge, fontFamily: fontFamily.display, fontWeight: '600', letterSpacing: -0.4 },
  titleMedium: { ...baseFonts.titleMedium, fontFamily: fontFamily.semibold, fontWeight: '600' },
  titleSmall: { ...baseFonts.titleSmall, fontFamily: fontFamily.semibold, fontWeight: '600' },
  bodyLarge: { ...baseFonts.bodyLarge, fontFamily: fontFamily.regular, fontWeight: '400' },
  bodyMedium: { ...baseFonts.bodyMedium, fontFamily: fontFamily.regular, fontWeight: '400' },
  bodySmall: { ...baseFonts.bodySmall, fontFamily: fontFamily.regular, fontWeight: '400' },
  labelLarge: { ...baseFonts.labelLarge, fontFamily: fontFamily.semibold, fontWeight: '600' },
  labelMedium: { ...baseFonts.labelMedium, fontFamily: fontFamily.mono, fontWeight: '400' },
  labelSmall: { ...baseFonts.labelSmall, fontFamily: fontFamily.mono, fontWeight: '400' },
};

const shared = {
  fonts: appFonts,
  roundness: 3,
  animation: { scale: 1 },
};

export const lightTheme: MD3Theme = {
  ...MD3LightTheme,
  ...shared,
  colors: {
    ...MD3LightTheme.colors,
    primary: palette.ember[600],
    onPrimary: '#FFF8EC',
    primaryContainer: palette.ember[200],
    onPrimaryContainer: '#4A1808',
    secondary: palette.ink[900],
    onSecondary: '#FFF8EC',
    secondaryContainer: palette.lime[200],
    onSecondaryContainer: palette.ink[900],
    tertiary: palette.teal[600],
    onTertiary: '#F7FBF8',
    tertiaryContainer: palette.teal[200],
    onTertiaryContainer: palette.teal[800],
    error: palette.rose[600],
    onError: '#FFF8F6',
    errorContainer: palette.rose[200],
    onErrorContainer: '#5C0F0A',
    background: palette.ink[100],
    onBackground: palette.ink[900],
    surface: palette.ink[50],
    onSurface: palette.ink[900],
    surfaceVariant: palette.ink[200],
    onSurfaceVariant: palette.ink[600],
    outline: palette.ink[400],
    outlineVariant: palette.ink[300],
    inverseSurface: palette.ink[900],
    inverseOnSurface: palette.ink[100],
    inversePrimary: palette.ember[300],
    surfaceDisabled: 'rgba(23, 21, 15, 0.06)',
    onSurfaceDisabled: 'rgba(23, 21, 15, 0.38)',
    backdrop: 'rgba(23, 21, 15, 0.56)',
    elevation: {
      ...MD3LightTheme.colors.elevation,
      level1: palette.ink[50],
      level2: '#F7F1E5',
      level3: '#F4EDDF',
    },
  },
};

export const darkTheme: MD3Theme = {
  ...MD3DarkTheme,
  ...shared,
  colors: {
    ...MD3DarkTheme.colors,
    primary: palette.ember[400],
    onPrimary: '#2A0F06',
    primaryContainer: '#5A2414',
    onPrimaryContainer: '#FFD9CC',
    secondary: palette.lime[300],
    onSecondary: '#28320C',
    secondaryContainer: '#3A4715',
    onSecondaryContainer: '#E7F5BE',
    tertiary: palette.teal[400],
    onTertiary: '#0E2E26',
    tertiaryContainer: palette.teal[700],
    onTertiaryContainer: '#CDEEE3',
    error: palette.rose[300],
    onError: '#690005',
    errorContainer: '#93000A',
    onErrorContainer: '#FFDAD6',
    background: '#13110D',
    onBackground: palette.ink[100],
    surface: '#1C1913',
    onSurface: palette.ink[100],
    surfaceVariant: '#2A251C',
    onSurfaceVariant: palette.ink[400],
    outline: palette.ink[600],
    outlineVariant: palette.ink[700],
    inverseSurface: palette.ink[100],
    inverseOnSurface: palette.ink[900],
    inversePrimary: palette.ember[600],
    surfaceDisabled: 'rgba(243, 238, 227, 0.08)',
    onSurfaceDisabled: 'rgba(243, 238, 227, 0.38)',
    backdrop: 'rgba(6, 5, 3, 0.74)',
    elevation: {
      ...MD3DarkTheme.colors.elevation,
      level1: '#1C1913',
      level2: '#211D16',
      level3: '#262119',
      level4: '#2B251C',
      level5: '#30291F',
    },
  },
};

export type ThemeMode = 'system' | 'light' | 'dark';

export const isDarkMode = (mode: ThemeMode, systemScheme: 'light' | 'dark' | null) =>
  mode === 'dark' || (mode === 'system' && systemScheme === 'dark');
