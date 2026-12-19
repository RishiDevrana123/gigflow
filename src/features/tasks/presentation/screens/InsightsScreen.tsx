import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useBlocState } from '@/core/bloc/react';
import { priorityColors } from '@/core/theme/priority';
import { fontFamily } from '@/core/theme/theme';
import { palette } from '@/core/theme/tokens';
import { formatLongDate } from '@/core/utils/date';
import { haptics } from '@/core/utils/haptics';
import { EmptyState } from '@/shared/components/EmptyState';
import { Screen } from '@/shared/components/Screen';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type { Priority, Task } from '../../domain/entities/Task';
import type { TaskListBloc } from '../blocs/TaskListBloc';
import { DueDateChip } from '../components/DueDateChip';
import { PriorityPill } from '../components/PriorityPill';

interface InsightsScreenProps {
  bloc: TaskListBloc;
}

const PRIORITY_ORDER: Priority[] = ['high', 'medium', 'low'];

function LedgerCell({
  label,
  value,
  marker,
}: {
  label: string;
  value: number;
  marker: string;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.ledgerCell}>
      <View style={styles.ledgerLabelRow}>
        <View style={[styles.ledgerMarker, { backgroundColor: marker }]} />
        <Text style={[styles.ledgerLabel, { color: colors.onSurfaceVariant }]}>
          {label}
        </Text>
      </View>
      <Text style={[styles.ledgerValue, { color: colors.onSurface }]}>
        {value}
      </Text>
    </View>
  );
}

export function InsightsScreen({ bloc }: InsightsScreenProps) {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const state = useBlocState(bloc);
  const { stats } = state;

  const maxWeekly = useMemo(
    () => Math.max(1, ...stats.weekly.map((day) => day.completed)),
    [stats.weekly],
  );

  const upNext = useMemo(
    () => state.visibleTasks.filter((task) => !task.isCompleted).slice(0, 3),
    [state.visibleTasks],
  );

  const weeklyTotal = stats.weekly.reduce((sum, day) => sum + day.completed, 0);
  const todayIndex = stats.weekly.length - 1;

  const cardStyle = [
    styles.card,
    { backgroundColor: colors.surface, borderColor: colors.outlineVariant },
  ];

  // Report cover: ink in light mode, warm paper in dark mode.
  const coverBg = isDark ? '#F3EEE3' : '#17150F';
  const coverInk = isDark ? '#17150F' : '#FBF7EE';
  const coverMuted = isDark ? 'rgba(23,21,15,0.62)' : 'rgba(251,247,238,0.65)';
  const coverRule = isDark ? 'rgba(23,21,15,0.16)' : 'rgba(251,247,238,0.18)';
  const coverAccent = isDark ? '#C8441D' : '#D6F26A';

  return (
    <Screen edges={['top']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.column}>
          <View style={styles.header}>
            <View style={styles.eyebrowRow}>
              <View
                style={[styles.eyebrowBar, { backgroundColor: colors.primary }]}
              />
              <Text style={[styles.eyebrow, { color: colors.primary }]}>
                YOUR WEEK IN NUMBERS
              </Text>
            </View>
            <Text style={[styles.title, { color: colors.onSurface }]}>
              Insights
            </Text>
            <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
              {formatLongDate()} · a clear read on your momentum.
            </Text>
          </View>

          {stats.total === 0 ? (
            <View style={cardStyle}>
              <EmptyState
                icon="chart-arc"
                title="Nothing to analyse yet"
                message="Add a few tasks and mark some complete. Your momentum, weekly rhythm and priority balance will show up here."
                actionLabel="Create a task"
                onAction={() => router.push('/task/new' as Href)}
                compact
              />
            </View>
          ) : (
            <>
              {/* Report cover */}
              <View
                style={[
                  styles.heroCard,
                  {
                    backgroundColor: coverBg,
                    borderColor: isDark ? '#3A342A' : '#2E2A20',
                  },
                ]}
              >
                <View style={styles.heroTopRow}>
                  <Text style={[styles.heroEyebrow, { color: coverAccent }]}>
                    COMPLETION RATE
                  </Text>
                  <Text style={[styles.heroCount, { color: coverMuted }]}>
                    {stats.completed}/{stats.total} DONE
                  </Text>
                </View>

                <View style={styles.heroMain}>
                  <View style={styles.heroNumberRow}>
                    <Text style={[styles.heroNumber, { color: coverInk }]}>
                      {stats.completionRate}
                    </Text>
                    <Text style={[styles.heroPercent, { color: coverAccent }]}>
                      %
                    </Text>
                  </View>
                  <View style={styles.heroCopy}>
                    <Text style={[styles.heroTitle, { color: coverInk }]}>
                      {stats.completed} of {stats.total} tasks done
                    </Text>
                    <Text style={[styles.heroBody, { color: coverMuted }]}>
                      {stats.overdue > 0
                        ? `${stats.overdue} ${stats.overdue === 1 ? 'task is' : 'tasks are'} overdue — knock those out first to protect your rating.`
                        : stats.active === 0
                          ? 'Every task is complete. That’s a clean slate.'
                          : 'Nothing overdue. Keep clearing today’s list at your own pace.'}
                    </Text>
                  </View>
                </View>

                <View
                  style={[styles.heroTrack, { backgroundColor: coverRule }]}
                >
                  <View
                    style={[
                      styles.heroFill,
                      {
                        width: `${stats.completionRate}%`,
                        backgroundColor: coverAccent,
                      },
                    ]}
                  />
                </View>
                <View style={styles.heroScale}>
                  <Text style={[styles.heroScaleText, { color: coverMuted }]}>
                    0
                  </Text>
                  <Text style={[styles.heroScaleText, { color: coverMuted }]}>
                    100
                  </Text>
                </View>
              </View>

              {/* Ledger */}
              <View
                style={[
                  styles.ledger,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.outlineVariant,
                  },
                ]}
              >
                <View style={styles.ledgerRow}>
                  <LedgerCell
                    label="ACTIVE"
                    value={stats.active}
                    marker={palette.blue[500]}
                  />
                  <View
                    style={[
                      styles.ledgerDivider,
                      { backgroundColor: colors.outlineVariant },
                    ]}
                  />
                  <LedgerCell
                    label="OVERDUE"
                    value={stats.overdue}
                    marker={palette.ember[500]}
                  />
                </View>
                <View
                  style={[
                    styles.ledgerRowRule,
                    { backgroundColor: colors.outlineVariant },
                  ]}
                />
                <View style={styles.ledgerRow}>
                  <LedgerCell
                    label="DUE TODAY"
                    value={stats.dueToday}
                    marker={palette.ochre[500]}
                  />
                  <View
                    style={[
                      styles.ledgerDivider,
                      { backgroundColor: colors.outlineVariant },
                    ]}
                  />
                  <LedgerCell
                    label="DONE THIS WEEK"
                    value={stats.completedThisWeek}
                    marker={palette.teal[500]}
                  />
                </View>
              </View>

              {/* Weekly chart */}
              <View style={cardStyle}>
                <View style={styles.cardHeaderRow}>
                  <View style={styles.cardHeaderCopy}>
                    <Text style={[styles.cardTitle, { color: colors.onSurface }]}>
                      This week
                    </Text>
                    <Text
                      style={[
                        styles.cardSubtitle,
                        { color: colors.onSurfaceVariant },
                      ]}
                    >
                      Tasks completed per day
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.weekTotal,
                      { borderColor: colors.outline, backgroundColor: colors.background },
                    ]}
                  >
                    <Text
                      style={[styles.weekTotalText, { color: colors.onSurface }]}
                    >
                      {weeklyTotal} DONE
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.chart,
                    { borderBottomColor: colors.outlineVariant },
                  ]}
                >
                  {stats.weekly.map((day, index) => {
                    const heightPct = Math.max(
                      day.completed === 0 ? 4 : 12,
                      (day.completed / maxWeekly) * 100,
                    );
                    const isToday = index === todayIndex;
                    return (
                      <View key={day.key} style={styles.barColumn}>
                        <Text
                          style={[
                            styles.barValue,
                            {
                              color: isToday
                                ? colors.primary
                                : colors.onSurfaceVariant,
                              opacity: day.completed > 0 ? 1 : 0.45,
                            },
                          ]}
                        >
                          {day.completed}
                        </Text>
                        <View style={styles.barArea}>
                          <View
                            style={[
                              styles.barFill,
                              {
                                height: `${heightPct}%`,
                                backgroundColor:
                                  day.completed === 0
                                    ? colors.outlineVariant
                                    : isToday
                                      ? colors.primary
                                      : colors.onSurface,
                              },
                            ]}
                          />
                        </View>
                        <Text
                          style={[
                            styles.barLabel,
                            {
                              color: isToday
                                ? colors.primary
                                : colors.onSurfaceVariant,
                            },
                          ]}
                        >
                          {day.shortLabel}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* Priority balance */}
              <View style={cardStyle}>
                <View style={styles.cardHeaderRow}>
                  <View style={styles.cardHeaderCopy}>
                    <Text style={[styles.cardTitle, { color: colors.onSurface }]}>
                      Priority balance
                    </Text>
                    <Text
                      style={[
                        styles.cardSubtitle,
                        { color: colors.onSurfaceVariant },
                      ]}
                    >
                      Completed vs total by urgency
                    </Text>
                  </View>
                </View>

                <View style={styles.priorityList}>
                  {PRIORITY_ORDER.map((priority) => {
                    const priorityTone = priorityColors(priority, isDark);
                    const bucket = stats.byPriority[priority];
                    const ratio =
                      bucket.total === 0 ? 0 : bucket.completed / bucket.total;
                    return (
                      <View key={priority} style={styles.priorityRow}>
                        <View style={styles.priorityHeader}>
                          <View style={styles.priorityName}>
                            <View
                              style={[
                                styles.priorityDot,
                                { backgroundColor: priorityTone.color },
                              ]}
                            />
                            <Text
                              style={[
                                styles.priorityLabel,
                                { color: colors.onSurface },
                              ]}
                            >
                              {priorityTone.label}
                            </Text>
                          </View>
                          <Text
                            style={[
                              styles.priorityCount,
                              { color: colors.onSurfaceVariant },
                            ]}
                          >
                            {bucket.completed} of {bucket.total} done
                          </Text>
                        </View>
                        <View
                          style={[
                            styles.progressTrack,
                            { backgroundColor: colors.surfaceVariant },
                          ]}
                        >
                          <View
                            style={[
                              styles.progressFill,
                              {
                                width: `${Math.round(ratio * 100)}%`,
                                backgroundColor: priorityTone.color,
                              },
                            ]}
                          />
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* Up next */}
              {upNext.length > 0 ? (
                <View style={[cardStyle, styles.upNextCard]}>
                  <View style={[styles.cardHeaderRow, styles.upNextHeader]}>
                    <View style={styles.cardHeaderCopy}>
                      <Text style={[styles.cardTitle, { color: colors.onSurface }]}>
                        Up next
                      </Text>
                      <Text
                        style={[
                          styles.cardSubtitle,
                          { color: colors.onSurfaceVariant },
                        ]}
                      >
                        Earliest deadlines first
                      </Text>
                    </View>
                  </View>
                  <View>
                    {upNext.map((task, index) => (
                      <UpNextRow
                        key={task.id}
                        index={index}
                        task={task}
                        last={index === upNext.length - 1}
                        onPress={() => {
                          haptics.selection();
                          router.push(`/task/${task.id}` as Href);
                        }}
                      />
                    ))}
                  </View>
                </View>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

function UpNextRow({
  task,
  index,
  last,
  onPress,
}: {
  task: Task;
  index: number;
  last: boolean;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.upNextRow,
        {
          borderBottomColor: colors.outlineVariant,
          borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
          opacity: pressed ? 0.65 : 1,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Open ${task.title}`}
    >
      <Text style={[styles.upNextIndex, { color: colors.primary }]}>
        {String(index + 1).padStart(2, '0')}
      </Text>
      <View style={styles.upNextText}>
        <Text
          numberOfLines={1}
          style={[styles.upNextTitle, { color: colors.onSurface }]}
        >
          {task.title}
        </Text>
        <View style={styles.upNextMeta}>
          <DueDateChip dueDate={task.dueDate} />
          <PriorityPill priority={task.priority} />
        </View>
      </View>
      <MaterialCommunityIcons
        name="arrow-top-right"
        size={18}
        color={colors.onSurfaceVariant}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 120,
    paddingTop: 8,
  },
  column: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    gap: 14,
  },
  header: {
    marginBottom: 2,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 8,
  },
  eyebrowBar: {
    width: 18,
    height: 2,
  },
  eyebrow: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8.5,
    letterSpacing: 1.5,
  },
  title: {
    fontFamily: fontFamily.display,
    fontSize: 32,
    lineHeight: 37,
    letterSpacing: -0.9,
  },
  subtitle: {
    fontFamily: fontFamily.regular,
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 3,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1.2,
    padding: 16,
    gap: 14,
  },
  heroCard: {
    borderRadius: 16,
    borderWidth: 1.2,
    padding: 17,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroEyebrow: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8.5,
    letterSpacing: 1.5,
  },
  heroCount: {
    fontFamily: fontFamily.mono,
    fontSize: 8.5,
    letterSpacing: 0.9,
  },
  heroMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 12,
  },
  heroNumberRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  heroNumber: {
    fontFamily: fontFamily.displayBold,
    fontSize: 56,
    lineHeight: 58,
    letterSpacing: -2.4,
  },
  heroPercent: {
    fontFamily: fontFamily.display,
    fontSize: 24,
    lineHeight: 30,
    marginTop: 5,
    marginLeft: 2,
  },
  heroCopy: {
    flex: 1,
    gap: 4,
  },
  heroTitle: {
    fontFamily: fontFamily.semibold,
    fontSize: 14.5,
    lineHeight: 19,
  },
  heroBody: {
    fontFamily: fontFamily.regular,
    fontSize: 11.5,
    lineHeight: 16.5,
  },
  heroTrack: {
    height: 6,
    borderRadius: 2,
    marginTop: 16,
    overflow: 'hidden',
  },
  heroFill: {
    height: '100%',
    borderRadius: 2,
  },
  heroScale: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  heroScaleText: {
    fontFamily: fontFamily.mono,
    fontSize: 7.5,
  },
  ledger: {
    borderRadius: 14,
    borderWidth: 1.2,
    overflow: 'hidden',
  },
  ledgerRow: {
    flexDirection: 'row',
  },
  ledgerCell: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  ledgerLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  ledgerMarker: {
    width: 6,
    height: 6,
    borderRadius: 1.5,
  },
  ledgerLabel: {
    fontFamily: fontFamily.mono,
    fontSize: 8,
    letterSpacing: 1.1,
  },
  ledgerValue: {
    fontFamily: fontFamily.display,
    fontSize: 29,
    lineHeight: 33,
    letterSpacing: -0.7,
    marginTop: 3,
  },
  ledgerDivider: {
    width: StyleSheet.hairlineWidth,
  },
  ledgerRowRule: {
    height: StyleSheet.hairlineWidth,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardHeaderCopy: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: fontFamily.display,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.4,
  },
  cardSubtitle: {
    fontFamily: fontFamily.regular,
    fontSize: 11.5,
    marginTop: 2,
  },
  weekTotal: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  weekTotalText: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8,
    letterSpacing: 0.8,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 7,
    height: 156,
    paddingTop: 4,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    gap: 6,
  },
  barValue: {
    fontFamily: fontFamily.monoBold,
    fontSize: 9,
  },
  barArea: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  barFill: {
    width: 16,
    borderRadius: 2,
  },
  barLabel: {
    fontFamily: fontFamily.monoBold,
    fontSize: 9,
    letterSpacing: 0.3,
  },
  priorityList: {
    gap: 13,
  },
  priorityRow: {
    gap: 6,
  },
  priorityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priorityName: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  priorityDot: {
    width: 7,
    height: 7,
    borderRadius: 1.5,
  },
  priorityLabel: {
    fontFamily: fontFamily.semibold,
    fontSize: 13,
  },
  priorityCount: {
    fontFamily: fontFamily.mono,
    fontSize: 9.5,
  },
  progressTrack: {
    height: 6,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  upNextCard: {
    paddingBottom: 4,
    gap: 4,
  },
  upNextHeader: {
    paddingBottom: 8,
  },
  upNextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
  },
  upNextIndex: {
    fontFamily: fontFamily.monoBold,
    fontSize: 9.5,
    letterSpacing: 0.5,
    width: 20,
  },
  upNextText: {
    flex: 1,
    gap: 5,
  },
  upNextTitle: {
    fontFamily: fontFamily.semibold,
    fontSize: 13.5,
  },
  upNextMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
});
