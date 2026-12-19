import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { fontFamily } from '@/core/theme/theme';
import { palette } from '@/core/theme/tokens';
import { passwordStrength } from '../../domain/validation/authValidation';
import { useAppTheme } from '@/shared/hooks/useAppTheme';

const BAR_COLORS = [
  palette.rose[500],
  palette.rose[500],
  palette.ochre[500],
  palette.ochre[500],
  palette.teal[500],
  palette.teal[500],
] as const;

export function PasswordStrengthMeter({ password }: { password: string }) {
  const { colors, isDark } = useAppTheme();
  const { score, label } = passwordStrength(password);
  const activeColor = isDark
    ? BAR_COLORS[score] === palette.rose[500]
      ? palette.rose[400]
      : BAR_COLORS[score] === palette.ochre[500]
        ? palette.ochre[400]
        : palette.teal[400]
    : (BAR_COLORS[score] ?? palette.rose[500]);

  if (!password) return null;

  return (
    <View style={styles.container} accessibilityLabel={`Password strength: ${label}`}>
      <View style={styles.bars}>
        {Array.from({ length: 5 }, (_, index) => (
          <View
            key={index}
            style={[
              styles.bar,
              {
                backgroundColor:
                  index < score ? activeColor : colors.surfaceVariant,
              },
            ]}
          />
        ))}
      </View>
      <Text
        style={[
          styles.label,
          { color: score >= 3 ? activeColor : colors.onSurfaceVariant },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: -6,
    marginHorizontal: 2,
  },
  bars: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  bar: {
    flex: 1,
    height: 4,
    borderRadius: 1,
  },
  label: {
    fontFamily: fontFamily.mono,
    fontSize: 9.5,
    letterSpacing: 0.4,
    minWidth: 70,
    textAlign: 'right',
    textTransform: 'uppercase',
  },
});
