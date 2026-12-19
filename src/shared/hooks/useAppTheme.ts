import { useTheme, type MD3Theme } from 'react-native-paper';

export function useAppTheme(): {
  theme: MD3Theme;
  colors: MD3Theme['colors'];
  isDark: boolean;
} {
  const theme = useTheme<MD3Theme>();
  return { theme, colors: theme.colors, isDark: theme.dark };
}
