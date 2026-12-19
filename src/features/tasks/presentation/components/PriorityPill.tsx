import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { priorityColors } from '@/core/theme/priority';
import { fontFamily } from '@/core/theme/theme';
import type { Priority } from '../../domain/entities/Task';
import { useAppTheme } from '@/shared/hooks/useAppTheme';

interface PriorityPillProps {
  priority: Priority;
  size?: 'sm' | 'md';
}

/**
 * Priority as a single coloured square and a mono label — closer to a file
 * tab than a candy-coloured pill.
 */
export function PriorityPill({ priority, size = 'sm' }: PriorityPillProps) {
  const { isDark } = useAppTheme();
  const palette = priorityColors(priority, isDark);
  const large = size === 'md';

  return (
    <View
      style={styles.pill}
      accessibilityLabel={`${palette.label} priority`}
    >
      <View
        style={[
          styles.square,
          {
            backgroundColor: palette.color,
            width: large ? 8 : 6.5,
            height: large ? 8 : 6.5,
          },
        ]}
      />
      <Text
        style={[
          styles.label,
          {
            color: palette.foreground,
            fontSize: large ? 12 : 10.5,
          },
        ]}
      >
        {palette.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
  },
  square: {
    borderRadius: 1.5,
  },
  label: {
    fontFamily: fontFamily.monoBold,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});
