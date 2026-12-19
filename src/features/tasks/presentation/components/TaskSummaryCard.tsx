import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import { Text } from 'react-native-paper';
import { fontFamily } from '@/core/theme/theme';
import { ProgressRing } from '@/shared/components/ProgressRing';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type { TaskStats } from '../../domain/entities/Task';

interface TaskSummaryCardProps {
  stats: TaskStats;
}

function LedgerStat({
  label,
  value,
  color,
  muted,
}: {
  label: string;
  value: number;
  color: string;
  muted: string;
}) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statLabel, { color: muted }]}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );
}

const cardElevation = Platform.select<ViewStyle>({
  web: { boxShadow: '4px 5px 0 rgba(226, 84, 44, 0.85)' } as ViewStyle,
  default: {
    shadowColor: '#E2542C',
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
})!;

/**
 * The day's dispatch ticket. Light mode prints it on ink; dark mode flips it
 * to warm paper — in both cases the type does the talking.
 */
export function TaskSummaryCard({ stats }: TaskSummaryCardProps) {
  const { isDark } = useAppTheme();

  const sheet = isDark ? '#F3EEE3' : '#17150F';
  const ink = isDark ? '#17150F' : '#FBF7EE';
  const muted = isDark ? 'rgba(23,21,15,0.64)' : 'rgba(251,247,238,0.66)';
  const rule = isDark ? 'rgba(23,21,15,0.16)' : 'rgba(251,247,238,0.18)';
  const accent = isDark ? '#C8441D' : '#D6F26A';
  const ringTrack = isDark ? 'rgba(23,21,15,0.14)' : 'rgba(251,247,238,0.2)';

  const stamp =
    stats.overdue > 0
      ? 'CATCH UP'
      : stats.active === 0
        ? 'ALL CLEAR'
        : 'ON TRACK';

  const subtitle =
    stats.overdue > 0
      ? `${stats.overdue} overdue — clear ${stats.overdue === 1 ? 'it' : 'them'} first.`
      : stats.active === 0
        ? 'Everything is wrapped up. Enjoy the breather.'
        : stats.dueToday === 0
          ? 'Nothing due today — get ahead on what’s next.'
          : 'You’re on track. Keep the momentum going.';

  return (
    <View
      style={[
        styles.card,
        cardElevation,
        {
          backgroundColor: sheet,
          borderColor: isDark ? '#3A342A' : '#2E2A20',
        },
      ]}
    >
      <View style={styles.topRow}>
        <Text style={[styles.eyebrow, { color: accent }]}>THE DAY AHEAD</Text>
        <View style={[styles.stamp, { borderColor: accent }]}>
          <Text style={[styles.stampText, { color: accent }]}>{stamp}</Text>
        </View>
      </View>

      <View style={styles.mainRow}>
        <View style={styles.mainCopy}>
          <View style={styles.numberRow}>
            <Text style={[styles.bigNumber, { color: ink }]}>
              {stats.dueToday}
            </Text>
            <View style={styles.numberLabelWrap}>
              <Text style={[styles.bigLabel, { color: ink }]}>
                {stats.dueToday === 1 ? 'TASK' : 'TASKS'}
              </Text>
              <Text style={[styles.bigLabel, { color: muted }]}>DUE TODAY</Text>
            </View>
          </View>
          <Text style={[styles.subtitle, { color: muted }]}>{subtitle}</Text>
        </View>

        <ProgressRing
          size={82}
          strokeWidth={8}
          progress={stats.completionRate / 100}
          color={accent}
          trackColor={ringTrack}
        >
          <Text style={[styles.ringValue, { color: ink }]}>
            {stats.completionRate}%
          </Text>
          <Text style={[styles.ringLabel, { color: muted }]}>DONE</Text>
        </ProgressRing>
      </View>

      <View style={[styles.statsRow, { borderTopColor: rule }]}>
        <LedgerStat
          label="OVERDUE"
          value={stats.overdue}
          color={stats.overdue > 0 ? (isDark ? '#C8441D' : '#FF9B78') : ink}
          muted={muted}
        />
        <View style={[styles.divider, { backgroundColor: rule }]} />
        <LedgerStat
          label="THIS WEEK"
          value={stats.completedThisWeek}
          color={ink}
          muted={muted}
        />
        <View style={[styles.divider, { backgroundColor: rule }]} />
        <LedgerStat
          label="ACTIVE"
          value={stats.active}
          color={ink}
          muted={muted}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1.2,
    padding: 17,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  eyebrow: {
    fontFamily: fontFamily.monoBold,
    fontSize: 9,
    letterSpacing: 1.7,
  },
  stamp: {
    borderWidth: 1.2,
    borderRadius: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    transform: [{ rotate: '-4deg' }],
  },
  stampText: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8,
    letterSpacing: 1.2,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 14,
  },
  mainCopy: {
    flex: 1,
  },
  numberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  bigNumber: {
    fontFamily: fontFamily.displayBold,
    fontSize: 48,
    lineHeight: 50,
    letterSpacing: -2,
  },
  numberLabelWrap: {
    justifyContent: 'center',
    gap: 1,
  },
  bigLabel: {
    fontFamily: fontFamily.monoBold,
    fontSize: 9,
    letterSpacing: 1.3,
  },
  subtitle: {
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 17.5,
    marginTop: 5,
    maxWidth: 215,
  },
  ringValue: {
    fontFamily: fontFamily.monoBold,
    fontSize: 16,
    letterSpacing: -0.4,
  },
  ringLabel: {
    fontFamily: fontFamily.mono,
    fontSize: 7.5,
    letterSpacing: 0.8,
    marginTop: 1,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statLabel: {
    fontFamily: fontFamily.mono,
    fontSize: 8,
    letterSpacing: 1.1,
  },
  statValue: {
    fontFamily: fontFamily.display,
    fontSize: 20,
    lineHeight: 23,
    letterSpacing: -0.4,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    height: 28,
  },
});
