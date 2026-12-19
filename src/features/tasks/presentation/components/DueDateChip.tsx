import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { describeDueDate, type DueTone } from '@/core/utils/date';
import { fontFamily } from '@/core/theme/theme';
import { palette } from '@/core/theme/tokens';
import { useAppTheme } from '@/shared/hooks/useAppTheme';

interface DueDateChipProps {
  dueDate: string;
  completed?: boolean;
  size?: 'sm' | 'md';
}

const tonePalette = (tone: DueTone, isDark: boolean) => {
  switch (tone) {
    case 'overdue':
      return {
        foreground: isDark ? palette.rose[400] : palette.rose[600],
        icon: 'calendar-alert' as const,
      };
    case 'today':
      return {
        foreground: isDark ? palette.ember[400] : palette.ember[600],
        icon: 'calendar-today' as const,
      };
    case 'soon':
      return {
        foreground: isDark ? palette.ochre[400] : palette.ochre[700],
        icon: 'calendar-clock' as const,
      };
    case 'done':
      return {
        foreground: isDark ? palette.teal[400] : palette.teal[600],
        icon: 'calendar-check' as const,
      };
    default:
      return {
        foreground: isDark ? palette.ink[400] : palette.ink[600],
        icon: 'calendar-blank-outline' as const,
      };
  }
};

/**
 * Due dates read like a dispatch note: an icon and a mono timestamp, no
 * bubble around them.
 */
export function DueDateChip({
  dueDate,
  completed = false,
  size = 'sm',
}: DueDateChipProps) {
  const { isDark } = useAppTheme();
  const due = describeDueDate(dueDate, { completed });
  const tone = tonePalette(due.tone, isDark);
  const large = size === 'md';

  return (
    <View style={styles.chip} accessibilityLabel={`Due ${due.label}`}>
      <MaterialCommunityIcons
        name={tone.icon}
        size={large ? 15 : 12.5}
        color={tone.foreground}
      />
      <Text
        style={[
          styles.label,
          { color: tone.foreground, fontSize: large ? 12 : 10.5 },
        ]}
      >
        {due.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  label: {
    fontFamily: fontFamily.monoBold,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});
