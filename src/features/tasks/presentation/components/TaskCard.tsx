import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { memo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { priorityColors } from '@/core/theme/priority';
import { fontFamily } from '@/core/theme/theme';
import { shadows } from '@/core/theme/tokens';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type { Task } from '../../domain/entities/Task';
import { DueDateChip } from './DueDateChip';
import { PriorityPill } from './PriorityPill';

interface TaskCardProps {
  task: Task;
  pending?: boolean;
  onPress: (task: Task) => void;
  onToggle: (task: Task) => void;
  onMore: (task: Task) => void;
}

function TaskCardComponent({
  task,
  pending = false,
  onPress,
  onToggle,
  onMore,
}: TaskCardProps) {
  const { colors, isDark } = useAppTheme();
  const priority = priorityColors(task.priority, isDark);
  const completed = task.isCompleted;

  return (
    <View
      style={[
        styles.card,
        shadows.subtle,
        {
          backgroundColor: completed ? colors.surfaceVariant : colors.surface,
          borderColor: colors.outlineVariant,
          opacity: pending ? 0.62 : 1,
        },
      ]}
      testID={`task-card-${task.id}`}
    >
      <Pressable
        onPress={() => onToggle(task)}
        disabled={pending}
        hitSlop={8}
        style={[
          styles.checkbox,
          completed
            ? {
                backgroundColor: colors.tertiary,
                borderColor: colors.tertiary,
              }
            : { borderColor: priority.color, backgroundColor: 'transparent' },
        ]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: completed, disabled: pending }}
        accessibilityLabel={
          completed
            ? `Mark ${task.title} as incomplete`
            : `Mark ${task.title} as complete`
        }
        testID={`task-toggle-${task.id}`}
      >
        {pending ? (
          <ActivityIndicator
            size={11}
            color={completed ? colors.onTertiary : priority.color}
          />
        ) : completed ? (
          <MaterialCommunityIcons
            name="check"
            size={15}
            color={isDark ? '#0E2E26' : '#F7FBF8'}
          />
        ) : null}
      </Pressable>

      <Pressable
        onPress={() => onPress(task)}
        onLongPress={() => onMore(task)}
        delayLongPress={320}
        disabled={pending}
        style={({ pressed }) => [styles.content, pressed && { opacity: 0.68 }]}
        accessibilityRole="button"
        accessibilityLabel={`${task.title}. ${priority.label} priority. ${
          completed ? 'Completed' : 'Not completed'
        }.`}
        accessibilityHint="Opens task details"
        testID={`task-open-${task.id}`}
      >
        <View style={styles.metaRow}>
          <PriorityPill priority={task.priority} />
          <View
            style={[styles.metaDivider, { backgroundColor: colors.outline }]}
          />
          <DueDateChip dueDate={task.dueDate} completed={completed} />
        </View>

        <Text
          numberOfLines={2}
          style={[
            styles.title,
            {
              color: completed ? colors.onSurfaceVariant : colors.onSurface,
              textDecorationLine: completed ? 'line-through' : 'none',
            },
          ]}
        >
          {task.title}
        </Text>
        {task.description ? (
          <Text
            numberOfLines={2}
            style={[
              styles.description,
              {
                color: colors.onSurfaceVariant,
                opacity: completed ? 0.65 : 1,
              },
            ]}
          >
            {task.description}
          </Text>
        ) : null}
      </Pressable>

      <Pressable
        onPress={() => onMore(task)}
        disabled={pending}
        hitSlop={8}
        style={({ pressed }) => [
          styles.moreButton,
          { backgroundColor: pressed ? colors.surfaceVariant : 'transparent' },
        ]}
        accessibilityRole="button"
        accessibilityLabel={`More actions for ${task.title}`}
        testID={`task-more-${task.id}`}
      >
        <MaterialCommunityIcons
          name="dots-horizontal"
          size={19}
          color={colors.onSurfaceVariant}
        />
      </Pressable>
    </View>
  );
}

export const TaskCard = memo(TaskCardComponent);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 13,
    paddingLeft: 13,
    paddingRight: 8,
    borderRadius: 14,
    borderWidth: 1.2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 6,
  },
  metaDivider: {
    width: 1,
    height: 10,
    opacity: 0.6,
  },
  title: {
    fontFamily: fontFamily.semibold,
    fontSize: 15.5,
    lineHeight: 21,
    letterSpacing: -0.15,
  },
  description: {
    fontFamily: fontFamily.regular,
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 3,
  },
  moreButton: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -1,
  },
});
