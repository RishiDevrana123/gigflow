import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { fontFamily } from '@/core/theme/theme';
import { useAppTheme } from '@/shared/hooks/useAppTheme';

interface ErrorBannerProps {
  message: string;
  onDismiss?: () => void;
  tone?: 'error' | 'info' | 'success';
}

const toneIcon = {
  error: 'alert-circle-outline',
  info: 'information-outline',
  success: 'check-circle-outline',
} as const;

export function ErrorBanner({
  message,
  onDismiss,
  tone = 'error',
}: ErrorBannerProps) {
  const { colors } = useAppTheme();

  const palette =
    tone === 'error'
      ? {
          background: colors.errorContainer,
          foreground: colors.onErrorContainer,
          border: colors.error,
        }
      : tone === 'success'
        ? {
            background: colors.tertiaryContainer,
            foreground: colors.onTertiaryContainer,
            border: colors.tertiary,
          }
        : {
            background: colors.secondaryContainer,
            foreground: colors.onSecondaryContainer,
            border: colors.secondary,
          };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: palette.background, borderColor: palette.border },
      ]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <MaterialCommunityIcons
        name={toneIcon[tone]}
        size={18}
        color={palette.foreground}
      />
      <Text style={[styles.message, { color: palette.foreground }]}>{message}</Text>
      {onDismiss ? (
        <Pressable
          onPress={onDismiss}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Dismiss message"
        >
          <MaterialCommunityIcons name="close" size={17} color={palette.foreground} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.2,
  },
  message: {
    flex: 1,
    fontFamily: fontFamily.medium,
    fontSize: 12.5,
    lineHeight: 18,
  },
});
