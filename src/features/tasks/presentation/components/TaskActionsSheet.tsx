import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { priorityColors } from '@/core/theme/priority';
import { fontFamily } from '@/core/theme/theme';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type { Task } from '../../domain/entities/Task';
import { DueDateChip } from './DueDateChip';
import { PriorityPill } from './PriorityPill';

interface TaskActionsSheetProps {
  task: Task | null;
  visible: boolean;
  onClose: () => void;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

interface ActionRowProps {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  onPress: () => void;
  tone?: 'default' | 'danger';
}

function ActionRow({ icon, label, onPress, tone = 'default' }: ActionRowProps) {
  const { colors } = useAppTheme();
  const danger = tone === 'danger';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionRow,
        { backgroundColor: pressed ? colors.surfaceVariant : 'transparent' },
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View
        style={[
          styles.actionIcon,
          {
            backgroundColor: danger
              ? colors.errorContainer
              : colors.primaryContainer,
            borderColor: danger ? colors.error : colors.primary,
          },
        ]}
      >
        <MaterialCommunityIcons
          name={icon}
          size={19}
          color={danger ? colors.error : colors.primary}
        />
      </View>
      <Text
        style={[
          styles.actionLabel,
          { color: danger ? colors.error : colors.onSurface },
        ]}
      >
        {label}
      </Text>
      <MaterialCommunityIcons
        name="arrow-right"
        size={18}
        color={colors.onSurfaceVariant}
      />
    </Pressable>
  );
}

export function TaskActionsSheet({
  task,
  visible,
  onClose,
  onToggle,
  onEdit,
  onDelete,
}: TaskActionsSheetProps) {
  const { colors, isDark } = useAppTheme();
  if (!task) return null;
  const priority = priorityColors(task.priority, isDark);

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View
        style={[styles.summary, { borderBottomColor: colors.outlineVariant }]}
      >
        <View
          style={[
            styles.summaryIcon,
            {
              backgroundColor: priority.background,
              borderColor: priority.color,
            },
          ]}
        >
          <MaterialCommunityIcons
            name={task.isCompleted ? 'check-bold' : 'clipboard-text-outline'}
            size={22}
            color={priority.foreground}
          />
        </View>
        <View style={styles.summaryText}>
          <Text
            numberOfLines={2}
            style={[styles.summaryTitle, { color: colors.onSurface }]}
          >
            {task.title}
          </Text>
          <View style={styles.summaryMeta}>
            <DueDateChip dueDate={task.dueDate} completed={task.isCompleted} />
            <PriorityPill priority={task.priority} />
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <ActionRow
          icon={task.isCompleted ? 'undo-variant' : 'check-circle-outline'}
          label={
            task.isCompleted ? 'Mark as incomplete' : 'Mark as complete'
          }
          onPress={() => {
            onClose();
            onToggle(task);
          }}
        />
        <ActionRow
          icon="pencil-outline"
          label="Edit task"
          onPress={() => {
            onClose();
            onEdit(task);
          }}
        />
        <ActionRow
          icon="trash-can-outline"
          label="Delete task"
          tone="danger"
          onPress={() => {
            onClose();
            onDelete(task);
          }}
        />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 16,
    marginBottom: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  summaryIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryText: {
    flex: 1,
    gap: 7,
  },
  summaryTitle: {
    fontFamily: fontFamily.display,
    fontSize: 19,
    lineHeight: 23,
    letterSpacing: -0.3,
  },
  summaryMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  actions: {
    gap: 2,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 9,
    paddingHorizontal: 6,
    borderRadius: 12,
  },
  actionIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    flex: 1,
    fontFamily: fontFamily.semibold,
    fontSize: 14.5,
  },
});
