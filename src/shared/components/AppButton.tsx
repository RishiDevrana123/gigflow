import { Button } from 'react-native-paper';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import { fontFamily } from '@/core/theme/theme';
import { useAppTheme } from '@/shared/hooks/useAppTheme';

type ButtonMode = 'contained' | 'outlined' | 'text' | 'elevated' | 'contained-tonal';

interface AppButtonProps {
  label: string;
  onPress: () => void;
  mode?: ButtonMode;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  tone?: 'primary' | 'danger' | 'neutral' | 'ink';
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  testID?: string;
  accessibilityLabel?: string;
}

/**
 * Material 3 button with the GigFlow proportions: 12px corners, 50px tall and
 * a label that sits tight to the optical centre.
 */
export function AppButton({
  label,
  onPress,
  mode = 'contained',
  loading = false,
  disabled = false,
  icon,
  tone = 'primary',
  style,
  contentStyle,
  labelStyle,
  testID,
  accessibilityLabel,
}: AppButtonProps) {
  const { colors } = useAppTheme();
  const isDisabled = disabled || loading;
  const filled = mode === 'contained' || mode === 'elevated';

  const buttonColor =
    tone === 'ink' && filled
      ? colors.onSurface
      : tone === 'danger' && filled
        ? colors.error
        : filled
          ? colors.primary
          : undefined;

  const textColor =
    tone === 'ink'
      ? filled
        ? colors.surface
        : colors.onSurface
      : tone === 'danger'
        ? filled
          ? colors.onError
          : colors.error
        : filled
          ? colors.onPrimary
          : colors.primary;

  const outlined = mode === 'outlined';
  const outlineColor =
    tone === 'ink'
      ? colors.onSurface
      : tone === 'danger'
        ? colors.error
        : colors.primary;

  return (
    <Button
      mode={mode}
      onPress={onPress}
      loading={loading}
      disabled={isDisabled}
      icon={icon}
      buttonColor={buttonColor}
      textColor={textColor}
      style={[
        { borderRadius: 10 },
        outlined && { borderWidth: 1.3, borderColor: outlineColor },
        style,
      ]}
      contentStyle={[{ height: 50, paddingHorizontal: 8 }, contentStyle]}
      labelStyle={[
        {
          fontFamily: fontFamily.semibold,
          fontSize: 14.5,
          letterSpacing: 0.15,
          marginVertical: 0,
        },
        labelStyle,
      ]}
      testID={testID}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      {label}
    </Button>
  );
}
