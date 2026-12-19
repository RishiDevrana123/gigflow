import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { addMonths, subMonths } from 'date-fns';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import {
  buildMonthGrid,
  formatMonthYear,
  fromDateKey,
  todayKey,
  type DateKey,
} from '@/core/utils/date';
import { haptics } from '@/core/utils/haptics';
import { fontFamily } from '@/core/theme/theme';
import { shadows } from '@/core/theme/tokens';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { AppButton } from './AppButton';

interface DatePickerModalProps {
  visible: boolean;
  value: DateKey;
  onSelect: (value: DateKey) => void;
  onClose: () => void;
}

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

/**
 * Custom cross-platform calendar sheet. Building it ourselves guarantees the
 * same look and behaviour on iOS, Android and web.
 */
export function DatePickerModal({
  visible,
  value,
  onSelect,
  onClose,
}: DatePickerModalProps) {
  const { colors } = useAppTheme();
  const [month, setMonth] = useState(() => fromDateKey(value));
  const [wasVisible, setWasVisible] = useState(visible);

  // Re-open the calendar on the currently selected month each time the modal
  // appears (React's recommended "adjust state on prop change" pattern).
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setMonth(fromDateKey(value));
  }

  const cells = buildMonthGrid(month);
  const today = todayKey();

  const navButton = (
    icon: 'chevron-left' | 'chevron-right',
    label: string,
    onPress: () => void,
  ) => (
    <Pressable
      onPress={() => {
        haptics.selection();
        onPress();
      }}
      style={({ pressed }) => [
        styles.navButton,
        {
          backgroundColor: pressed ? colors.surfaceVariant : colors.surface,
          borderColor: colors.outline,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
    >
      <MaterialCommunityIcons name={icon} size={19} color={colors.onSurface} />
    </Pressable>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.backdrop }]}
          onPress={onClose}
          accessibilityLabel="Close date picker"
        />
        <View
          style={[
            styles.card,
            shadows.floating,
            { backgroundColor: colors.surface, borderColor: colors.outline },
          ]}
          accessibilityViewIsModal
        >
          <View style={styles.headerRow}>
            <View style={styles.headerCopy}>
              <Text style={[styles.eyebrow, { color: colors.primary }]}>
                PICK A DUE DATE
              </Text>
              <Text style={[styles.monthTitle, { color: colors.onSurface }]}>
                {formatMonthYear(month)}
              </Text>
            </View>
            <View style={styles.navRow}>
              {navButton('chevron-left', 'Previous month', () =>
                setMonth((current) => subMonths(current, 1)),
              )}
              {navButton('chevron-right', 'Next month', () =>
                setMonth((current) => addMonths(current, 1)),
              )}
            </View>
          </View>

          <View style={[styles.weekRow, { borderBottomColor: colors.outlineVariant }]}>
            {WEEKDAYS.map((day, index) => (
              <Text
                key={`${day}-${index}`}
                style={[styles.weekday, { color: colors.onSurfaceVariant }]}
              >
                {day}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {cells.map((cell) => {
              const selected = cell.key === value;
              const isToday = cell.key === today;
              return (
                <View key={cell.key} style={styles.cellWrapper}>
                  <Pressable
                    onPress={() => {
                      haptics.selection();
                      onSelect(cell.key);
                    }}
                    style={({ pressed }) => [
                      styles.cell,
                      selected && { backgroundColor: colors.primary },
                      isToday &&
                        !selected && {
                          borderWidth: 1.5,
                          borderColor: colors.primary,
                        },
                      pressed &&
                        !selected && { backgroundColor: colors.surfaceVariant },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={cell.key}
                    accessibilityState={{ selected }}
                  >
                    <Text
                      style={[
                        styles.cellText,
                        {
                          color: selected
                            ? colors.onPrimary
                            : cell.inMonth
                              ? colors.onSurface
                              : colors.onSurfaceVariant,
                          opacity: cell.inMonth || selected ? 1 : 0.35,
                          fontFamily: selected
                            ? fontFamily.bold
                            : fontFamily.medium,
                        },
                      ]}
                    >
                      {cell.date.getDate()}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>

          <View style={[styles.footer, { borderTopColor: colors.outlineVariant }]}>
            <Pressable
              onPress={() => {
                haptics.selection();
                setMonth(fromDateKey(today));
                onSelect(today);
              }}
              style={styles.todayButton}
              accessibilityRole="button"
              accessibilityLabel="Pick today"
            >
              <MaterialCommunityIcons
                name="calendar-today"
                size={15}
                color={colors.primary}
              />
              <Text style={[styles.todayText, { color: colors.primary }]}>
                Jump to today
              </Text>
            </Pressable>
            <AppButton
              label="Done"
              onPress={onClose}
              style={styles.doneButton}
              contentStyle={{ height: 44, paddingHorizontal: 16 }}
              labelStyle={{ fontSize: 14 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerCopy: {
    flex: 1,
  },
  eyebrow: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8.5,
    letterSpacing: 1.5,
    marginBottom: 3,
  },
  monthTitle: {
    fontFamily: fontFamily.display,
    fontSize: 24,
    letterSpacing: -0.5,
  },
  navRow: {
    flexDirection: 'row',
    gap: 6,
  },
  navButton: {
    width: 36,
    height: 36,
    borderRadius: 9,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekRow: {
    flexDirection: 'row',
    paddingBottom: 8,
    marginBottom: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  weekday: {
    width: '14.2857%',
    textAlign: 'center',
    fontSize: 9.5,
    fontFamily: fontFamily.monoBold,
    letterSpacing: 0.6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cellWrapper: {
    width: '14.2857%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  cell: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: {
    fontSize: 13.5,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  todayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  todayText: {
    fontFamily: fontFamily.monoBold,
    fontSize: 10,
    letterSpacing: 0.4,
  },
  doneButton: {
    borderRadius: 10,
    minWidth: 92,
  },
});
