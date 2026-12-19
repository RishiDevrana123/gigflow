import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { format } from 'date-fns';
import { useRouter, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useBloc, useBlocState } from '@/core/bloc/react';
import { useOwnedBloc } from '@/core/bloc/useOwnedBloc';
import { useDependencies } from '@/core/di/DependenciesContext';
import { FeedbackCubit } from '@/core/feedback/feedbackCubit';
import { priorityColors } from '@/core/theme/priority';
import { fontFamily } from '@/core/theme/theme';
import { shadows } from '@/core/theme/tokens';
import {
  addDaysToKey,
  formatLongDate,
  fromDateKey,
  todayKey,
  type DateKey,
} from '@/core/utils/date';
import { haptics } from '@/core/utils/haptics';
import { AppButton } from '@/shared/components/AppButton';
import { AppTextField } from '@/shared/components/AppTextField';
import { DatePickerModal } from '@/shared/components/DatePickerModal';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { Screen } from '@/shared/components/Screen';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { Skeleton } from '@/shared/components/Skeleton';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type { Priority } from '../../domain/entities/Task';
import {
  TaskFormBloc,
  TaskFormDescriptionChanged,
  TaskFormDueDateChanged,
  TaskFormErrorDismissed,
  TaskFormPriorityChanged,
  TaskFormRetryRequested,
  TaskFormStarted,
  TaskFormSubmitted,
  TaskFormTitleChanged,
} from '../blocs/TaskFormBloc';

interface TaskFormScreenProps {
  userId: string;
  taskId: string | null;
}

const PRIORITY_OPTIONS: {
  value: Priority;
  label: string;
  hint: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
}[] = [
  { value: 'low', label: 'Low', hint: 'Can wait', icon: 'flag-outline' },
  { value: 'medium', label: 'Medium', hint: 'Normal', icon: 'flag-variant-outline' },
  { value: 'high', label: 'High', hint: 'Urgent', icon: 'fire' },
];

function formatDueLabel(key: DateKey): string {
  const date = fromDateKey(key);
  const today = todayKey();
  const quick =
    key === today
      ? 'Today'
      : key === addDaysToKey(today, 1)
        ? 'Tomorrow'
        : key === addDaysToKey(today, -1)
          ? 'Yesterday'
          : null;
  return `${quick ? `${quick} · ` : ''}${format(date, 'EEE, d MMM yyyy')}`;
}

export function TaskFormScreen({ userId, taskId }: TaskFormScreenProps) {
  const router = useRouter();
  const dependencies = useDependencies();
  const feedback = useBloc(FeedbackCubit);
  const { colors, isDark } = useAppTheme();
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const bloc = useOwnedBloc(
    () =>
      new TaskFormBloc(userId, {
        getTask: dependencies.tasks.getTask,
        createTask: dependencies.tasks.createTask,
        updateTask: dependencies.tasks.updateTask,
      }),
  );
  const state = useBlocState(bloc);
  const handledSaved = useRef(false);

  useEffect(() => {
    bloc.add(new TaskFormStarted(taskId));
  }, [bloc, taskId]);

  useEffect(() => {
    if (state.status !== 'saved' || !state.savedTask || handledSaved.current) {
      return;
    }
    handledSaved.current = true;
    haptics.success();
    feedback.success(
      state.mode === 'edit'
        ? 'Task updated.'
        : 'Task created. You’ve got this!',
    );
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/' as Href);
    }
  }, [feedback, router, state.mode, state.savedTask, state.status]);

  const isEdit = taskId !== null;
  const today = todayKey();

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/' as Href);
  };

  const quickDates: { label: string; value: DateKey }[] = [
    { label: 'Today', value: today },
    { label: 'Tomorrow', value: addDaysToKey(today, 1) },
    { label: 'In 3 days', value: addDaysToKey(today, 3) },
    { label: 'Next week', value: addDaysToKey(today, 7) },
  ];

  return (
    <Screen edges={['top']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScreenHeader
        title={isEdit ? 'Edit task' : 'New task'}
        subtitle={isEdit ? 'Update the details below' : 'Capture it before it slips'}
        onBack={goBack}
        backIcon="close"
        backLabel="Close form"
      />

      {state.status === 'loading' ? (
        <View style={styles.loadingWrap}>
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <Skeleton width="35%" height={11} radius={3} />
            <Skeleton width="100%" height={52} radius={12} />
            <Skeleton width="30%" height={11} radius={3} />
            <Skeleton width="100%" height={112} radius={12} />
            <Skeleton width="100%" height={54} radius={12} />
          </View>
        </View>
      ) : state.status === 'error' ? (
        <View style={styles.loadingWrap}>
          <EmptyState
            icon="cloud-alert-outline"
            title="Couldn’t load task"
            message={state.errorMessage ?? 'Please check your connection and retry.'}
            actionLabel="Try again"
            onAction={() => bloc.add(new TaskFormRetryRequested())}
            compact
          />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.column}>
              {state.errorMessage ? (
                <ErrorBanner
                  message={state.errorMessage}
                  onDismiss={() => bloc.add(new TaskFormErrorDismissed())}
                />
              ) : null}

              <View
                style={[
                  styles.card,
                  shadows.subtle,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.outlineVariant,
                  },
                ]}
              >
                <Text style={[styles.sectionLabel, { color: colors.primary }]}>
                  01 · WHAT NEEDS TO GET DONE?
                </Text>
                <AppTextField
                  label="Task title"
                  value={state.title}
                  onChangeText={(value) =>
                    bloc.add(new TaskFormTitleChanged(value))
                  }
                  placeholder="e.g. Deliver grocery order · Sector 21"
                  leftIcon="format-title"
                  maxLength={80}
                  errorText={state.errors.title}
                  helperText={`${state.title.length}/80`}
                  returnKeyType="next"
                  autoCapitalize="sentences"
                  autoFocus={!isEdit}
                  testID="task-title-input"
                />

                <AppTextField
                  label="Description (optional)"
                  value={state.description}
                  onChangeText={(value) =>
                    bloc.add(new TaskFormDescriptionChanged(value))
                  }
                  placeholder="Add pickup details, customer notes, links…"
                  multiline
                  numberOfLines={4}
                  maxLength={500}
                  errorText={state.errors.description}
                  helperText={`${state.description.length}/500`}
                  style={styles.multiline}
                  testID="task-description-input"
                />
              </View>

              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.outlineVariant,
                  },
                ]}
              >
                <Text style={[styles.sectionLabel, { color: colors.primary }]}>
                  02 · DUE DATE
                </Text>

                <Pressable
                  onPress={() => {
                    haptics.selection();
                    setDatePickerOpen(true);
                  }}
                  style={({ pressed }) => [
                    styles.dateField,
                    {
                      backgroundColor: pressed
                        ? colors.surfaceVariant
                        : colors.background,
                      borderColor: state.errors.dueDate
                        ? colors.error
                        : colors.outlineVariant,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`Due date: ${formatDueLabel(state.dueDate)}. Tap to change.`}
                  testID="task-due-date"
                >
                  <View
                    style={[
                      styles.dateIcon,
                      {
                        backgroundColor: colors.primaryContainer,
                        borderColor: colors.primary,
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="calendar-month-outline"
                      size={20}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.dateText}>
                    <Text
                      style={[styles.dateValue, { color: colors.onSurface }]}
                    >
                      {formatDueLabel(state.dueDate)}
                    </Text>
                    <Text
                      style={[
                        styles.dateHint,
                        { color: colors.onSurfaceVariant },
                      ]}
                    >
                      Tap to pick another day
                    </Text>
                  </View>
                  <MaterialCommunityIcons
                    name="chevron-down"
                    size={20}
                    color={colors.onSurfaceVariant}
                  />
                </Pressable>
                {state.errors.dueDate ? (
                  <Text style={[styles.fieldError, { color: colors.error }]}>
                    {state.errors.dueDate}
                  </Text>
                ) : null}

                <View style={styles.quickDates}>
                  {quickDates.map((option) => {
                    const active = state.dueDate === option.value;
                    return (
                      <Pressable
                        key={option.label}
                        onPress={() => {
                          haptics.selection();
                          bloc.add(new TaskFormDueDateChanged(option.value));
                        }}
                        style={({ pressed }) => [
                          styles.quickDate,
                          {
                            backgroundColor: active
                              ? colors.onSurface
                              : 'transparent',
                            borderColor: active
                              ? colors.onSurface
                              : colors.outline,
                            opacity: pressed ? 0.8 : 1,
                          },
                        ]}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                      >
                        <Text
                          style={[
                            styles.quickDateText,
                            {
                              color: active
                                ? colors.surface
                                : colors.onSurfaceVariant,
                            },
                          ]}
                        >
                          {option.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.outlineVariant,
                  },
                ]}
              >
                <Text style={[styles.sectionLabel, { color: colors.primary }]}>
                  03 · PRIORITY
                </Text>
                <View style={styles.priorityRow}>
                  {PRIORITY_OPTIONS.map((option) => {
                    const selected = state.priority === option.value;
                    const palette = priorityColors(option.value, isDark);
                    return (
                      <Pressable
                        key={option.value}
                        onPress={() => {
                          haptics.selection();
                          bloc.add(new TaskFormPriorityChanged(option.value));
                        }}
                        style={({ pressed }) => [
                          styles.priorityCard,
                          {
                            backgroundColor: selected
                              ? palette.background
                              : colors.background,
                            borderColor: selected
                              ? palette.color
                              : colors.outlineVariant,
                            opacity: pressed ? 0.85 : 1,
                          },
                        ]}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        accessibilityLabel={`${option.label} priority, ${option.hint}`}
                        testID={`priority-${option.value}`}
                      >
                        <View
                          style={[
                            styles.priorityIcon,
                            {
                              backgroundColor: selected
                                ? palette.color
                                : colors.surfaceVariant,
                            },
                          ]}
                        >
                          <MaterialCommunityIcons
                            name={option.icon}
                            size={18}
                            color={selected ? '#FFFFFF' : palette.color}
                          />
                        </View>
                        <Text
                          style={[
                            styles.priorityLabel,
                            {
                              color: selected
                                ? palette.foreground
                                : colors.onSurface,
                            },
                          ]}
                        >
                          {option.label}
                        </Text>
                        <Text
                          style={[
                            styles.priorityHint,
                            {
                              color: selected
                                ? palette.foreground
                                : colors.onSurfaceVariant,
                            },
                          ]}
                        >
                          {option.hint}
                        </Text>
                        {selected ? (
                          <View
                            style={[
                              styles.priorityCheck,
                              { backgroundColor: palette.color },
                            ]}
                          >
                            <MaterialCommunityIcons
                              name="check"
                              size={10}
                              color="#FFFFFF"
                            />
                          </View>
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
                {state.errors.priority ? (
                  <Text style={[styles.fieldError, { color: colors.error }]}>
                    {state.errors.priority}
                  </Text>
                ) : null}
              </View>

              <Text style={[styles.tip, { color: colors.onSurfaceVariant }]}>
                {formatLongDate()} · Tasks are sorted by due date so the
                nearest deadlines always sit on top.
              </Text>

              <AppButton
                label={isEdit ? 'Save changes' : 'Create task'}
                icon={isEdit ? 'content-save-outline' : 'check'}
                onPress={() => {
                  haptics.light();
                  bloc.add(new TaskFormSubmitted());
                }}
                loading={state.status === 'saving'}
                style={styles.submit}
                testID="task-submit"
              />
              <AppButton
                label="Cancel"
                mode="text"
                tone="ink"
                onPress={goBack}
                disabled={state.status === 'saving'}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      )}

      <DatePickerModal
        visible={datePickerOpen}
        value={state.dueDate}
        onSelect={(value) => bloc.add(new TaskFormDueDateChanged(value))}
        onClose={() => setDatePickerOpen(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 40,
  },
  column: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    gap: 14,
  },
  loadingWrap: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1.2,
    padding: 16,
    gap: 14,
  },
  sectionLabel: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8.5,
    letterSpacing: 1.5,
    marginBottom: -2,
  },
  multiline: {
    minHeight: 112,
    textAlignVertical: 'top',
  },
  dateField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.2,
    borderRadius: 12,
    padding: 12,
  },
  dateIcon: {
    width: 42,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateText: {
    flex: 1,
  },
  dateValue: {
    fontFamily: fontFamily.semibold,
    fontSize: 14.5,
  },
  dateHint: {
    fontFamily: fontFamily.regular,
    fontSize: 11.5,
    marginTop: 1,
  },
  quickDates: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickDate: {
    paddingHorizontal: 11,
    height: 34,
    borderRadius: 6,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickDateText: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8.5,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  fieldError: {
    fontFamily: fontFamily.medium,
    fontSize: 12,
    marginTop: -6,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityCard: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 5,
    position: 'relative',
  },
  priorityIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  priorityLabel: {
    fontFamily: fontFamily.semibold,
    fontSize: 13.5,
  },
  priorityHint: {
    fontFamily: fontFamily.regular,
    fontSize: 10.5,
  },
  priorityCheck: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 15,
    height: 15,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tip: {
    fontFamily: fontFamily.regular,
    fontSize: 11.5,
    lineHeight: 17.5,
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  submit: {
    marginTop: 4,
  },
});
