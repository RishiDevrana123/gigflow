import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFocusEffect, useRouter, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useBloc, useBlocState } from '@/core/bloc/react';
import { useOwnedBloc } from '@/core/bloc/useOwnedBloc';
import { useDependencies } from '@/core/di/DependenciesContext';
import { FeedbackCubit } from '@/core/feedback/feedbackCubit';
import { priorityColors } from '@/core/theme/priority';
import { fontFamily } from '@/core/theme/theme';
import { shadows } from '@/core/theme/tokens';
import { formatLongDate, formatShortDateTime } from '@/core/utils/date';
import { haptics } from '@/core/utils/haptics';
import { AppButton } from '@/shared/components/AppButton';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { Screen } from '@/shared/components/Screen';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { Skeleton } from '@/shared/components/Skeleton';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type { Task } from '../../domain/entities/Task';
import {
  TaskDetailBloc,
  TaskDetailDeleteRequested,
  TaskDetailNoticeConsumed,
  TaskDetailReloadRequested,
  TaskDetailRetryRequested,
  TaskDetailStarted,
  TaskDetailToggleRequested,
} from '../blocs/TaskDetailBloc';
import { DueDateChip } from '../components/DueDateChip';
import { PriorityPill } from '../components/PriorityPill';

interface TaskDetailScreenProps {
  userId: string;
  taskId: string;
}

function DetailRow({
  icon,
  label,
  value,
  last = false,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  value: string;
  last?: boolean;
}) {
  const { colors } = useAppTheme();
  return (
    <View
      style={[
        styles.detailRow,
        {
          borderBottomColor: colors.outlineVariant,
          borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
        },
      ]}
    >
      <View
        style={[
          styles.detailIcon,
          {
            backgroundColor: colors.surfaceVariant,
            borderColor: colors.outlineVariant,
          },
        ]}
      >
        <MaterialCommunityIcons
          name={icon}
          size={16}
          color={colors.onSurfaceVariant}
        />
      </View>
      <View style={styles.detailText}>
        <Text style={[styles.detailLabel, { color: colors.onSurfaceVariant }]}>
          {label.toUpperCase()}
        </Text>
        <Text style={[styles.detailValue, { color: colors.onSurface }]}>
          {value}
        </Text>
      </View>
    </View>
  );
}

export function TaskDetailScreen({ userId, taskId }: TaskDetailScreenProps) {
  const router = useRouter();
  const dependencies = useDependencies();
  const feedback = useBloc(FeedbackCubit);
  const { colors, isDark } = useAppTheme();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const bloc = useOwnedBloc(
    () =>
      new TaskDetailBloc(userId, {
        getTask: dependencies.tasks.getTask,
        setCompleted: dependencies.tasks.setCompleted,
        deleteTask: dependencies.tasks.deleteTask,
      }),
  );
  const state = useBlocState(bloc);

  const hasFocused = useRef(false);
  const hasClosed = useRef(false);

  useEffect(() => {
    bloc.add(new TaskDetailStarted(taskId));
  }, [bloc, taskId]);

  useFocusEffect(
    useCallback(() => {
      if (!hasFocused.current) {
        hasFocused.current = true;
        return;
      }
      bloc.add(new TaskDetailReloadRequested());
    }, [bloc]),
  );

  const handleClose = useCallback(() => {
    if (hasClosed.current) return;
    hasClosed.current = true;
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/' as Href);
    }
  }, [router]);

  useEffect(() => {
    if (state.status !== 'deleted' || hasClosed.current) return;
    hasClosed.current = true;
    feedback.success('Task deleted.');
    haptics.success();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/' as Href);
    }
  }, [feedback, router, state.status]);

  useEffect(() => {
    if (!state.notice) return;
    const notice = state.notice;
    feedback.show(notice.message, notice.kind);
    if (notice.kind === 'error') haptics.warning();
    bloc.add(new TaskDetailNoticeConsumed());
  }, [bloc, feedback, state.notice]);

  const task = state.task;

  return (
    <Screen edges={['top']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScreenHeader
        title="Task details"
        subtitle={task ? (task.isCompleted ? 'Completed' : 'Active') : undefined}
        onBack={handleClose}
        right={
          task ? (
            <>
              <Pressable
                onPress={() => {
                  haptics.selection();
                  router.push(`/task/${task.id}/edit` as Href);
                }}
                style={({ pressed }) => [
                  styles.headerButton,
                  {
                    backgroundColor: pressed
                      ? colors.outlineVariant
                      : colors.surface,
                    borderColor: colors.outline,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Edit task"
                testID="detail-edit"
                hitSlop={6}
              >
                <MaterialCommunityIcons
                  name="pencil-outline"
                  size={18}
                  color={colors.onSurface}
                />
              </Pressable>
              <Pressable
                onPress={() => {
                  haptics.selection();
                  setConfirmDelete(true);
                }}
                style={({ pressed }) => [
                  styles.headerButton,
                  {
                    backgroundColor: colors.errorContainer,
                    borderColor: colors.error,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Delete task"
                testID="detail-delete"
                hitSlop={6}
              >
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={colors.error}
                />
              </Pressable>
            </>
          ) : null
        }
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.column}>
          {state.status === 'loading' ? (
            <View style={styles.loading}>
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.outlineVariant,
                  },
                ]}
              >
                <Skeleton width={30} height={30} radius={8} />
                <Skeleton width="80%" height={24} radius={6} />
                <Skeleton width="55%" height={24} radius={6} />
                <View style={styles.skeletonChips}>
                  <Skeleton width={96} height={20} radius={4} />
                  <Skeleton width={84} height={20} radius={4} />
                </View>
              </View>
              <Skeleton width="100%" height={120} radius={16} />
            </View>
          ) : state.status === 'error' ? (
            <View style={styles.centerState}>
              <ErrorBanner
                message={
                  state.error ?? 'We couldn’t load this task. Please try again.'
                }
              />
              <AppButton
                label="Try again"
                mode="outlined"
                icon="refresh"
                onPress={() => bloc.add(new TaskDetailRetryRequested())}
                style={{ marginTop: 14, alignSelf: 'stretch' }}
              />
            </View>
          ) : state.status === 'not-found' || !task ? (
            <EmptyState
              icon="file-question-outline"
              title="Task not found"
              message="This task may have been deleted from another device."
              actionLabel="Back to tasks"
              onAction={handleClose}
            />
          ) : (
            <TaskDetailBody
              task={task}
              isUpdating={state.isUpdating}
              onToggle={() => {
                haptics.selection();
                bloc.add(new TaskDetailToggleRequested());
              }}
              onEdit={() => {
                haptics.selection();
                router.push(`/task/${task.id}/edit` as Href);
              }}
            />
          )}
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={confirmDelete}
        title="Delete task?"
        message={
          task
            ? `“${task.title}” will be permanently removed. This can’t be undone.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onDismiss={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          haptics.warning();
          bloc.add(new TaskDetailDeleteRequested());
        }}
      />
    </Screen>
  );
}

function TaskDetailBody({
  task,
  isUpdating,
  onToggle,
  onEdit,
}: {
  task: Task;
  isUpdating: boolean;
  onToggle: () => void;
  onEdit: () => void;
}) {
  const { colors, isDark } = useAppTheme();
  const priority = priorityColors(task.priority, isDark);
  const completed = task.isCompleted;
  const statusColor = completed ? colors.tertiary : priority.foreground;
  const statusBg = completed ? colors.tertiaryContainer : priority.background;

  return (
    <>
      <View
        style={[
          styles.card,
          shadows.subtle,
          { backgroundColor: colors.surface, borderColor: colors.outline },
        ]}
      >
        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusPill,
              {
                backgroundColor: statusBg,
                borderColor: statusColor,
              },
            ]}
          >
            <MaterialCommunityIcons
              name={completed ? 'check-bold' : 'progress-clock'}
              size={12}
              color={statusColor}
            />
            <Text style={[styles.statusPillText, { color: statusColor }]}>
              {completed ? 'COMPLETED' : 'IN PROGRESS'}
            </Text>
          </View>
          <Text style={[styles.dueLong, { color: colors.onSurfaceVariant }]}>
            {formatLongDate(new Date(`${task.dueDate}T00:00:00`)).toUpperCase()}
          </Text>
        </View>

        <Text
          style={[
            styles.title,
            {
              color: completed ? colors.onSurfaceVariant : colors.onSurface,
              textDecorationLine: completed ? 'line-through' : 'none',
            },
          ]}
          testID="detail-title"
        >
          {task.title}
        </Text>

        <View style={styles.chipsRow}>
          <DueDateChip
            dueDate={task.dueDate}
            completed={completed}
            size="md"
          />
          <View
            style={[styles.metaDivider, { backgroundColor: colors.outline }]}
          />
          <PriorityPill priority={task.priority} size="md" />
        </View>

        <View style={[styles.divider, { backgroundColor: colors.outlineVariant }]} />

        <Text style={[styles.sectionLabel, { color: colors.primary }]}>
          NOTES
        </Text>
        <Text
          style={[
            styles.description,
            { color: task.description ? colors.onSurface : colors.onSurfaceVariant },
          ]}
        >
          {task.description || 'No description added for this task.'}
        </Text>
      </View>

      <View
        style={[
          styles.card,
          styles.detailCard,
          { backgroundColor: colors.surface, borderColor: colors.outlineVariant },
        ]}
      >
        <Text style={[styles.sectionLabel, { color: colors.primary }]}>
          LEDGER
        </Text>
        <DetailRow
          icon="calendar-plus"
          label="Created"
          value={formatShortDateTime(task.createdAt)}
        />
        <DetailRow
          icon="calendar-edit"
          label="Last updated"
          value={formatShortDateTime(task.updatedAt)}
        />
        <DetailRow
          icon="calendar-check"
          label="Completed"
          value={
            task.completedAt ? formatShortDateTime(task.completedAt) : 'Not yet'
          }
        />
        <DetailRow
          icon="flag-outline"
          label="Priority"
          value={`${priority.label} priority`}
          last
        />
      </View>

      <View style={styles.actions}>
        <AppButton
          label={completed ? 'Mark as incomplete' : 'Mark as complete'}
          icon={completed ? 'undo-variant' : 'check-circle-outline'}
          onPress={onToggle}
          loading={isUpdating}
          tone={completed ? 'ink' : 'primary'}
          mode={completed ? 'outlined' : 'contained'}
          testID="detail-toggle"
        />
        <AppButton
          label="Edit task"
          icon="pencil-outline"
          mode="outlined"
          tone="ink"
          onPress={onEdit}
          testID="detail-edit-button"
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 44,
    flexGrow: 1,
  },
  column: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    gap: 14,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loading: {
    gap: 14,
  },
  centerState: {
    paddingVertical: 24,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1.2,
    padding: 18,
    gap: 12,
  },
  detailCard: {
    gap: 2,
    paddingVertical: 16,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
  },
  statusPillText: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8,
    letterSpacing: 1.1,
  },
  dueLong: {
    fontFamily: fontFamily.mono,
    fontSize: 8.5,
    letterSpacing: 0.8,
    flexShrink: 1,
    textAlign: 'right',
  },
  title: {
    fontFamily: fontFamily.display,
    fontSize: 27,
    lineHeight: 33,
    letterSpacing: -0.8,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    alignItems: 'center',
  },
  metaDivider: {
    width: 1,
    height: 12,
    opacity: 0.6,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 2,
  },
  sectionLabel: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8.5,
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  description: {
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 22,
    marginTop: -4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 11,
  },
  detailIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailText: {
    flex: 1,
  },
  detailLabel: {
    fontFamily: fontFamily.mono,
    fontSize: 8,
    letterSpacing: 1.1,
  },
  detailValue: {
    fontFamily: fontFamily.semibold,
    fontSize: 13.5,
    marginTop: 2,
  },
  actions: {
    gap: 10,
    marginTop: 4,
  },
  skeletonChips: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
});
