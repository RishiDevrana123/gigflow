import { Platform, type ViewStyle } from 'react-native';

/**
 * “Ink & Ember” — GigFlow's art direction.
 *
 * Warm paper, dense ink and a single safety-orange accent, with a hit of acid
 * lime for momentum. It borrows from field notebooks, dispatch tickets and
 * independent print rather than the usual glossy app gradients.
 */
export const palette = {
  ink: {
    950: '#0F0E0B',
    900: '#17150F',
    800: '#242017',
    700: '#3A342A',
    600: '#5B5346',
    500: '#847A68',
    400: '#B4A992',
    300: '#D8CEBC',
    200: '#EAE3D5',
    100: '#F3EEE3',
    50: '#FBF7EE',
  },
  ember: {
    800: '#7A280E',
    700: '#9A3212',
    600: '#C8441D',
    500: '#E2542C',
    400: '#FF7A4D',
    300: '#FF9B78',
    200: '#F7D9CB',
    100: '#FBE9E1',
    50: '#FDF4EF',
  },
  lime: {
    800: '#3E4A15',
    700: '#5B6B23',
    600: '#7C8F2E',
    500: '#A8C63F',
    400: '#C6DB8A',
    300: '#D6F26A',
    200: '#E4EDC8',
    100: '#EFF5DC',
  },
  teal: {
    800: '#153B33',
    700: '#1F4F45',
    600: '#2F6B5E',
    500: '#3F8475',
    400: '#7FC6B4',
    300: '#A9DCCD',
    200: '#DDE8DF',
    100: '#EDF4F0',
  },
  blue: {
    700: '#31576F',
    600: '#3F6D8C',
    500: '#5A8AA8',
    400: '#9CC7DE',
    300: '#C5DEEA',
    200: '#DDE8EE',
    100: '#EFF5F8',
  },
  ochre: {
    700: '#7A4E06',
    600: '#A66A0A',
    500: '#C98A12',
    400: '#E9C46A',
    300: '#F2D99C',
    200: '#F5E6C8',
    100: '#FBF3E2',
  },
  rose: {
    700: '#8E2B23',
    600: '#A8231B',
    500: '#C24444',
    400: '#FF8A7A',
    300: '#FFB4A8',
    200: '#F7D6D2',
    100: '#FBEAE7',
  },
} as const;

export const priorityPalette = {
  low: {
    label: 'Low',
    color: palette.blue[600],
    foreground: palette.blue[700],
    background: palette.blue[200],
    darkBackground: 'rgba(90, 138, 168, 0.2)',
    darkForeground: palette.blue[400],
  },
  medium: {
    label: 'Medium',
    color: palette.ochre[600],
    foreground: palette.ochre[700],
    background: palette.ochre[200],
    darkBackground: 'rgba(201, 138, 18, 0.18)',
    darkForeground: palette.ochre[400],
  },
  high: {
    label: 'High',
    color: palette.ember[600],
    foreground: palette.ember[700],
    background: palette.ember[200],
    darkBackground: 'rgba(226, 84, 44, 0.22)',
    darkForeground: palette.ember[400],
  },
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
  giant: 56,
} as const;

export const radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
} as const;

export const layout = {
  screenPadding: 20,
  maxContentWidth: 640,
  maxFormWidth: 480,
  tabBarHeight: 64,
  hitSlop: 8,
} as const;

const nativeShadow = (
  opacity: number,
  radius: number,
  offsetY: number,
  elevation: number,
): ViewStyle => ({
  shadowColor: '#17150F',
  shadowOpacity: opacity,
  shadowRadius: radius,
  shadowOffset: { width: 0, height: offsetY },
  elevation,
});

/**
 * Paper is mostly flat. Depth comes from a hard, offset edge — like a card
 * resting on a desk — instead of soft, hazy blurs.
 */
export const shadows = {
  none: {} as ViewStyle,
  card: Platform.select<ViewStyle>({
    web: { boxShadow: '2px 3px 0 rgba(23, 21, 15, 0.10)' } as ViewStyle,
    default: nativeShadow(0.07, 9, 3, 2),
  })!,
  floating: Platform.select<ViewStyle>({
    web: { boxShadow: '4px 5px 0 rgba(23, 21, 15, 0.18)' } as ViewStyle,
    default: nativeShadow(0.16, 16, 7, 6),
  })!,
  subtle: Platform.select<ViewStyle>({
    web: { boxShadow: '1px 2px 0 rgba(23, 21, 15, 0.06)' } as ViewStyle,
    default: nativeShadow(0.04, 5, 1, 1),
  })!,
} as const;
