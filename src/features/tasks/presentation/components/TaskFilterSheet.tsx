import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { countActiveFilters } from '@/features/tasks/domain/services/taskQuery';
import { priorityColors } from '@/core/theme/priority';
import { fontFamily } from '@/core/theme/theme';
import { AppButton } from '@/shared/components/AppButton';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type {
  DueFilter,
  Priority,
  PriorityFilter,
  StatusFilter,
  TaskFilter,
} from '../../domain/entities/Task';

interface TaskFilterSheetProps {
  visible: boolean;
  filter: TaskFilter;
  resultCount: number;
  onClose: () => void;
  onChange: (changes: Partial<TaskFilter>) => void;
  onClear: () => void;
}

interface OptionChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  dotColor?: string;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  testID?: string;
}

function OptionChip({
  label,
  selected,
  onPress,
  dotColor,
  icon,
  testID,
}: OptionChipProps) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? colors.onSurface : colors.surface,
          borderColor: selected ? colors.onSurface : colors.outline,
          opacity: pressed ? 0.82 : 1,
        },
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${label}${selected ? ', selected' : ''}`}
    >
      {dotColor ? (
        <View
          style={[
            styles.dot,
            { backgroundColor: selected ? colors.primary : dotColor },
          ]}
        />
      ) : null}
      {icon ? (
        <MaterialCommunityIcons
          name={icon}
          size={15}
          color={selected ? colors.surface : colors.onSurfaceVariant}
        />
      ) : null}
      <Text
        style={[
          styles.chipLabel,
          { color: selected ? colors.surface : colors.onSurface },
        ]}
      >
        {label}
      </Text>
      {selected ? (
        <MaterialCommunityIcons name="check" size={14} color={colors.primary} />
      ) : null}
    </Pressable>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.onSurfaceVariant }]}>
        {title.toUpperCase()}
      </Text>
      <View style={styles.chipRow}>{children}</View>
    </View>
  );
}

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'incomplete', label: 'To do' },
  { value: 'completed', label: 'Completed' },
];

const PRIORITY_OPTIONS: { value: PriorityFilter; label: string }[] = [
  { value: 'all', label: 'Any' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const DUE_OPTIONS: { value: DueFilter; label: string; icon: keyof typeof MaterialCommunityIcons.glyphMap }[] = [
  { value: 'all', label: 'Any date', icon: 'calendar-blank-outline' },
  { value: 'today', label: 'Today', icon: 'calendar-today' },
  { value: 'week', label: 'Next 7 days', icon: 'calendar-week' },
  { value: 'overdue', label: 'Overdue', icon: 'calendar-alert' },
];

export function TaskFilterSheet({
  visible,
  filter,
  resultCount,
  onClose,
  onChange,
  onClear,
}: TaskFilterSheetProps) {
  const { colors, isDark } = useAppTheme();
  const activeCount = countActiveFilters(filter);

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Filter tasks">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        bounces={false}
      >
        <Section title="Status">
          {STATUS_OPTIONS.map((option) => (
            <OptionChip
              key={option.value}
              label={option.label}
              selected={filter.status === option.value}
              onPress={() => onChange({ status: option.value })}
              testID={`filter-status-${option.value}`}
            />
          ))}
        </Section>

        <Section title="Priority">
          {PRIORITY_OPTIONS.map((option) => (
            <OptionChip
              key={option.value}
              label={option.label}
              selected={filter.priority === option.value}
              onPress={() => onChange({ priority: option.value as Priority | 'all' })}
              dotColor={
                option.value === 'all'
                  ? undefined
                  : priorityColors(option.value as Priority, isDark).color
              }
              testID={`filter-priority-${option.value}`}
            />
          ))}
        </Section>

        <Section title="Due date">
          {DUE_OPTIONS.map((option) => (
            <OptionChip
              key={option.value}
              label={option.label}
              selected={filter.due === option.value}
              onPress={() => onChange({ due: option.value })}
              icon={option.icon}
              testID={`filter-due-${option.value}`}
            />
          ))}
        </Section>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: colors.outlineVariant }]}>
        <AppButton
          label={activeCount > 0 ? `Reset (${activeCount})` : 'Reset'}
          mode="outlined"
          icon="filter-remove-outline"
          onPress={onClear}
          disabled={activeCount === 0}
          style={[styles.footerButton, styles.resetButton]}
          contentStyle={styles.footerContent}
          labelStyle={styles.footerLabel}
          testID="filter-reset"
        />
        <AppButton
          label={`Show ${resultCount} ${resultCount === 1 ? 'task' : 'tasks'}`}
          onPress={onClose}
          icon="check"
          style={[styles.footerButton, styles.showButton]}
          contentStyle={styles.footerContent}
          labelStyle={styles.footerLabel}
          testID="filter-apply"
        />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    gap: 20,
    paddingBottom: 8,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8.5,
    letterSpacing: 1.4,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 38,
    paddingHorizontal: 11,
    borderRadius: 9,
    borderWidth: 1.2,
  },
  chipLabel: {
    fontFamily: fontFamily.semibold,
    fontSize: 12.5,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 2,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footerButton: {
    borderRadius: 10,
  },
  resetButton: {
    flexGrow: 0,
    flexShrink: 1,
    minWidth: 104,
  },
  showButton: {
    flex: 1,
  },
  footerContent: {
    height: 46,
    paddingHorizontal: 12,
  },
  footerLabel: {
    fontSize: 13.5,
  },
});
