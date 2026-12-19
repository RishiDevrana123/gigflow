import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  TextInput,
  View,
  type ListRenderItem,
  type ViewStyle,
} from 'react-native';
import { Text } from 'react-native-paper';
import { BlocListener, useBloc, useBlocState } from '@/core/bloc/react';
import { FeedbackCubit } from '@/core/feedback/feedbackCubit';
import { fontFamily } from '@/core/theme/theme';
import { formatLongDate, greeting } from '@/core/utils/date';
import { haptics } from '@/core/utils/haptics';
import { Avatar } from '@/shared/components/Avatar';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { Screen } from '@/shared/components/Screen';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type { AppUser } from '@/features/auth/domain/entities/AppUser';
import type { StatusFilter, Task } from '../../domain/entities/Task';
import { countActiveFilters } from '../../domain/services/taskQuery';
import {
  TaskDeleteRequested,
  TaskFilterChanged,
  TaskFiltersCleared,
  TaskListRefreshed,
  TaskNoticeConsumed,
  TaskSearchChanged,
  TaskToggleRequested,
  type TaskListBloc,
} from '../blocs/TaskListBloc';
import { TaskActionsSheet } from '../components/TaskActionsSheet';
import { TaskCard } from '../components/TaskCard';
import { TaskEmptyState } from '../components/TaskEmptyState';
import { TaskFilterSheet } from '../components/TaskFilterSheet';
import { TaskListSkeleton } from '../components/TaskListSkeleton';
import { TaskSummaryCard } from '../components/TaskSummaryCard';

interface TaskListScreenProps {
  bloc: TaskListBloc;
  user: AppUser;
}

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'incomplete', label: 'To do' },
  { value: 'completed', label: 'Done' },
];

const fabElevation = Platform.select<ViewStyle>({
  web: { boxShadow: '4px 5px 0 rgba(226, 84, 44, 0.9)' } as ViewStyle,
  default: {
    shadowColor: '#E2542C',
    shadowOpacity: 0.55,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 7,
  },
})!;

export function TaskListScreen({ bloc, user }: TaskListScreenProps) {
  const router = useRouter();
  const feedback = useBloc(FeedbackCubit);
  const { colors, isDark } = useAppTheme();
  const state = useBlocState(bloc);

  const [actionsTask, setActionsTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);

  const activeFilters = countActiveFilters(state.filter);
  const hasAnyTasks = state.tasks.length > 0;

  const quickStatus: StatusFilter =
    state.filter.status === 'all' && activeFilters === 0
      ? 'all'
      : state.filter.status;

  const openCreate = useCallback(() => {
    router.push('/task/new' as Href);
  }, [router]);

  const openTask = useCallback(
    (task: Task) => {
      router.push(`/task/${task.id}` as Href);
    },
    [router],
  );

  const openEdit = useCallback(
    (task: Task) => {
      router.push(`/task/${task.id}/edit` as Href);
    },
    [router],
  );

  const openInsights = useCallback(() => {
    router.push('/insights' as Href);
  }, [router]);

  const renderItem: ListRenderItem<Task> = useCallback(
    ({ item }) => (
      <TaskCard
        task={item}
        pending={state.pendingIds.includes(item.id)}
        onPress={openTask}
        onToggle={(task) => {
          haptics.selection();
          bloc.add(new TaskToggleRequested(task));
        }}
        onMore={(task) => {
          haptics.selection();
          setActionsTask(task);
        }}
      />
    ),
    [bloc, openTask, state.pendingIds],
  );

  const statusCount = (value: StatusFilter) =>
    value === 'all'
      ? state.stats.total
      : value === 'incomplete'
        ? state.stats.active
        : state.stats.completed;

  const header = (
    <View style={styles.header}>
      <View style={styles.topBar}>
        <View style={styles.topBarText}>
          <View style={styles.dateRow}>
            <View
              style={[styles.dateBar, { backgroundColor: colors.primary }]}
            />
            <Text style={[styles.date, { color: colors.onSurfaceVariant }]}>
              {formatLongDate().toUpperCase()}
            </Text>
          </View>
          <Text style={[styles.greeting, { color: colors.onSurface }]}>
            {greeting()},
          </Text>
          <Text
            style={[styles.name, { color: colors.primary }]}
            numberOfLines={1}
          >
            {user.displayName || 'Gig worker'}.
          </Text>
        </View>
        <Avatar
          name={user.displayName || user.email}
          size={46}
          onPress={() => router.push('/profile' as Href)}
          accessibilityLabel="Open profile and settings"
        />
      </View>

      <Pressable
        onPress={openInsights}
        accessibilityRole="button"
        accessibilityLabel={`Today’s focus. ${state.stats.dueToday} due today, ${state.stats.overdue} overdue, ${state.stats.completionRate}% complete.`}
        style={({ pressed }) => ({ opacity: pressed ? 0.94 : 1 })}
      >
        <TaskSummaryCard stats={state.stats} />
      </Pressable>

      <View
        style={[
          styles.searchField,
          {
            backgroundColor: colors.surface,
            borderColor: colors.outlineVariant,
          },
        ]}
      >
        <MaterialCommunityIcons
          name="magnify"
          size={19}
          color={colors.onSurfaceVariant}
        />
        <TextInput
          value={state.filter.query}
          onChangeText={(value) => bloc.add(new TaskSearchChanged(value))}
          placeholder="Search tasks, notes, errands…"
          placeholderTextColor={colors.onSurfaceVariant}
          style={[styles.searchInput, { color: colors.onSurface }]}
          selectionColor={colors.primary}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="Search tasks"
          testID="task-search"
        />
        {state.filter.query.length > 0 ? (
          <Pressable
            onPress={() => bloc.add(new TaskSearchChanged(''))}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
          >
            <MaterialCommunityIcons
              name="close-circle"
              size={17}
              color={colors.onSurfaceVariant}
            />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.controlsRow}>
        <View
          style={[styles.statusTabs, { borderBottomColor: colors.outlineVariant }]}
        >
          {STATUS_TABS.map((tab) => {
            const active = quickStatus === tab.value;
            return (
              <Pressable
                key={tab.value}
                onPress={() => {
                  haptics.selection();
                  bloc.add(new TaskFilterChanged({ status: tab.value }));
                }}
                style={[
                  styles.statusTab,
                  active && { borderBottomColor: colors.primary },
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                testID={`quick-status-${tab.value}`}
              >
                <Text
                  style={[
                    styles.statusLabel,
                    { color: active ? colors.onSurface : colors.onSurfaceVariant },
                  ]}
                >
                  {tab.label}
                </Text>
                <Text
                  style={[
                    styles.statusCount,
                    { color: active ? colors.primary : colors.onSurfaceVariant },
                  ]}
                >
                  {statusCount(tab.value)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={() => {
            haptics.selection();
            setFilterOpen(true);
          }}
          style={({ pressed }) => [
            styles.filterButton,
            {
              backgroundColor:
                activeFilters > 0 ? colors.onSurface : colors.surface,
              borderColor:
                activeFilters > 0 ? colors.onSurface : colors.outline,
              opacity: pressed ? 0.82 : 1,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            activeFilters > 0
              ? `Filters, ${activeFilters} active`
              : 'Open filters'
          }
          testID="open-filters"
        >
          <MaterialCommunityIcons
            name="tune-variant"
            size={17}
            color={activeFilters > 0 ? colors.surface : colors.onSurface}
          />
          {activeFilters > 0 ? (
            <View
              style={[styles.filterBadge, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.filterBadgeText}>{activeFilters}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      {activeFilters > 0 ? (
        <View style={styles.activeFiltersRow}>
          <View style={styles.activeChips}>
            {state.filter.status !== 'all' ? (
              <ActiveFilter
                label={
                  state.filter.status === 'completed' ? 'Completed' : 'To do'
                }
                onRemove={() =>
                  bloc.add(new TaskFilterChanged({ status: 'all' }))
                }
              />
            ) : null}
            {state.filter.priority !== 'all' ? (
              <ActiveFilter
                label={`${state.filter.priority} priority`}
                onRemove={() =>
                  bloc.add(new TaskFilterChanged({ priority: 'all' }))
                }
              />
            ) : null}
            {state.filter.due !== 'all' ? (
              <ActiveFilter
                label={
                  state.filter.due === 'today'
                    ? 'Due today'
                    : state.filter.due === 'week'
                      ? 'Next 7 days'
                      : 'Overdue'
                }
                onRemove={() => bloc.add(new TaskFilterChanged({ due: 'all' }))}
              />
            ) : null}
          </View>
          <Pressable
            onPress={() => bloc.add(new TaskFiltersCleared())}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Clear all filters"
          >
            <Text style={[styles.clearAll, { color: colors.primary }]}>
              CLEAR ALL
            </Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.listHeading}>
        <View style={styles.listHeadingLeft}>
          <Text style={[styles.sectionTitle, { color: colors.onSurface }]}>
            {activeFilters > 0 ? 'Matching tasks' : 'Your tasks'}
          </Text>
          <Text style={[styles.countText, { color: colors.onSurfaceVariant }]}>
            [{state.visibleTasks.length}]
          </Text>
        </View>
        <View style={styles.sortHint}>
          <MaterialCommunityIcons
            name="arrow-up"
            size={12}
            color={colors.onSurfaceVariant}
          />
          <Text style={[styles.sortHintText, { color: colors.onSurfaceVariant }]}>
            DUE DATE
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <Screen edges={['top']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <BlocListener
        bloc={bloc}
        listenWhen={(next) => next.notice !== null}
        listener={(next) => {
          if (!next.notice) return;
          const { message, kind, undoTaskId } = next.notice;
          if (kind === 'success') haptics.success();
          if (undoTaskId) {
            feedback.show(message, kind, 'Undo', () => {
              const latest = bloc.state.tasks.find(
                (task) => task.id === undoTaskId,
              );
              if (latest && latest.isCompleted) {
                haptics.selection();
                bloc.add(new TaskToggleRequested(latest));
              }
            });
          } else {
            feedback.show(message, kind);
          }
          bloc.add(new TaskNoticeConsumed());
        }}
      />

      <View style={styles.column}>
        <FlatList
          data={state.status === 'ready' ? state.visibleTasks : []}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListHeaderComponent={header}
          ListEmptyComponent={
            state.status === 'loading' || state.status === 'idle' ? (
              <TaskListSkeleton />
            ) : state.status === 'error' ? (
              <View style={styles.errorWrap}>
                <ErrorBanner
                  message={
                    state.error ??
                    'We couldn’t load your tasks. Check your connection and retry.'
                  }
                />
                <Pressable
                  onPress={() => bloc.add(new TaskListRefreshed())}
                  style={[styles.retryButton, { borderColor: colors.outline }]}
                  accessibilityRole="button"
                >
                  <MaterialCommunityIcons
                    name="refresh"
                    size={16}
                    color={colors.onSurface}
                  />
                  <Text style={[styles.retryText, { color: colors.onSurface }]}>
                    Try again
                  </Text>
                </Pressable>
              </View>
            ) : (
              <TaskEmptyState
                hasAnyTasks={hasAnyTasks}
                hasActiveFilters={
                  activeFilters > 0 || state.filter.query.trim().length > 0
                }
                onCreate={openCreate}
                onClearFilters={() => bloc.add(new TaskFiltersCleared())}
              />
            )
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          refreshControl={
            <RefreshControl
              refreshing={state.isRefreshing}
              onRefresh={() => bloc.add(new TaskListRefreshed())}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          ItemSeparatorComponent={ItemSeparator}
        />

        <Pressable
          onPress={() => {
            haptics.light();
            openCreate();
          }}
          style={({ pressed }) => [
            styles.fabWrap,
            fabElevation,
            {
              opacity: pressed ? 0.92 : 1,
              transform: [{ scale: pressed ? 0.97 : 1 }],
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Create a new task"
          testID="new-task-fab"
        >
          <View
            style={[
              styles.fab,
              {
                backgroundColor: isDark ? '#F3EEE3' : '#17150F',
                borderColor: isDark ? '#F3EEE3' : '#17150F',
              },
            ]}
          >
            <View style={[styles.fabIcon, { backgroundColor: colors.primary }]}>
              <MaterialCommunityIcons
                name="plus"
                size={18}
                color={isDark ? '#2A0F06' : '#FFF8EC'}
              />
            </View>
            <Text
              style={[
                styles.fabLabel,
                { color: isDark ? '#17150F' : '#FBF7EE' },
              ]}
            >
              New task
            </Text>
          </View>
        </Pressable>
      </View>

      <TaskActionsSheet
        task={actionsTask}
        visible={actionsTask !== null}
        onClose={() => setActionsTask(null)}
        onToggle={(task) => {
          haptics.selection();
          bloc.add(new TaskToggleRequested(task));
        }}
        onEdit={openEdit}
        onDelete={(task) => setDeleteTarget(task)}
      />

      <TaskFilterSheet
        visible={filterOpen}
        filter={state.filter}
        resultCount={state.visibleTasks.length}
        onClose={() => setFilterOpen(false)}
        onChange={(changes) => bloc.add(new TaskFilterChanged(changes))}
        onClear={() => bloc.add(new TaskFiltersCleared())}
      />

      <ConfirmDialog
        visible={deleteTarget !== null}
        title="Delete task?"
        message={
          deleteTarget
            ? `“${deleteTarget.title}” will be permanently removed. This can’t be undone.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onDismiss={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          const target = deleteTarget;
          setDeleteTarget(null);
          haptics.warning();
          bloc.add(new TaskDeleteRequested(target));
        }}
      />
    </Screen>
  );
}

function ActiveFilter({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onRemove}
      style={[styles.activeChip, { borderColor: colors.outline }]}
      accessibilityRole="button"
      accessibilityLabel={`Remove filter ${label}`}
    >
      <Text style={[styles.activeChipText, { color: colors.onSurface }]}>
        {label.toUpperCase()}
      </Text>
      <MaterialCommunityIcons name="close" size={12} color={colors.onSurface} />
    </Pressable>
  );
}

function ItemSeparator() {
  return <View style={{ height: 10 }} />;
}

const styles = StyleSheet.create({
  column: {
    flex: 1,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 132,
    flexGrow: 1,
  },
  header: {
    paddingTop: 8,
    gap: 16,
    marginBottom: 14,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  topBarText: {
    flex: 1,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 8,
  },
  dateBar: {
    width: 18,
    height: 2,
  },
  date: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8.5,
    letterSpacing: 1.4,
  },
  greeting: {
    fontFamily: fontFamily.display,
    fontSize: 28,
    lineHeight: 31,
    letterSpacing: -0.8,
  },
  name: {
    fontFamily: fontFamily.displayItalic,
    fontSize: 30,
    lineHeight: 35,
    letterSpacing: -0.9,
  },
  searchField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    height: 46,
    borderWidth: 1.2,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    paddingVertical: 0,
    paddingHorizontal: 0,
    margin: 0,
    fontFamily: fontFamily.medium,
    fontSize: 13.5,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statusTabs: {
    flex: 1,
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  statusTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 37,
    paddingHorizontal: 2,
    marginRight: 16,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  statusLabel: {
    fontFamily: fontFamily.semibold,
    fontSize: 13,
  },
  statusCount: {
    fontFamily: fontFamily.mono,
    fontSize: 9,
    marginTop: 1,
  },
  filterButton: {
    height: 37,
    minWidth: 42,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  filterBadge: {
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8.5,
    lineHeight: 12,
    color: '#FFF8EC',
  },
  activeFiltersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: -4,
  },
  activeChips: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  activeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
  },
  activeChipText: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8.5,
    letterSpacing: 0.4,
  },
  clearAll: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8.5,
    letterSpacing: 0.8,
  },
  listHeading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  listHeadingLeft: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 7,
  },
  sectionTitle: {
    fontFamily: fontFamily.display,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.5,
  },
  countText: {
    fontFamily: fontFamily.mono,
    fontSize: 10,
    letterSpacing: 0.3,
  },
  sortHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  sortHintText: {
    fontFamily: fontFamily.mono,
    fontSize: 8,
    letterSpacing: 1.1,
  },
  errorWrap: {
    gap: 12,
    paddingTop: 8,
  },
  retryButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.2,
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  retryText: {
    fontFamily: fontFamily.semibold,
    fontSize: 12.5,
  },
  fabWrap: {
    position: 'absolute',
    right: 20,
    bottom: 18,
    borderRadius: 12,
  },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingLeft: 7,
    paddingRight: 17,
    height: 52,
    borderRadius: 12,
    borderWidth: 1.2,
  },
  fabIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabLabel: {
    fontFamily: fontFamily.semibold,
    fontSize: 14.5,
    letterSpacing: 0.1,
  },
});
