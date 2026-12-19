import { usePathname } from 'expo-router';
import { Portal, Snackbar, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBloc, useBlocState } from '@/core/bloc/react';
import { FeedbackCubit } from '@/core/feedback/feedbackCubit';
import { fontFamily } from '@/core/theme/theme';
import { useAppTheme } from '@/shared/hooks/useAppTheme';

/**
 * Global snackbar renderer. Screens call `FeedbackCubit.show()` instead of
 * embedding their own transient UI.
 */
export function SnackbarHost() {
  const feedback = useBloc(FeedbackCubit);
  const message = useBlocState(feedback);
  const { isDark } = useAppTheme();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  if (!message) return null;

  // On the task list the extended FAB lives above the tab bar, so lift the
  // snackbar above it instead of covering it. Other screens clear the tab bar
  // and keep the notice just above their bottom actions.
  const isTaskList = pathname === '/';
  const bottomOffset = (isTaskList ? 146 : 78) + insets.bottom;

  const background =
    message.kind === 'success'
      ? '#1F4F45'
      : message.kind === 'error'
        ? '#8E2B23'
        : isDark
          ? '#2A251C'
          : '#17150F';

  return (
    <Portal>
      <Snackbar
        key={message.id}
        visible
        onDismiss={() => feedback.dismiss()}
        duration={3400}
        wrapperStyle={{
          bottom: bottomOffset,
          paddingBottom: 0,
          paddingHorizontal: 16,
        }}
        style={{
          backgroundColor: background,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: 'rgba(251,247,238,0.16)',
          width: '100%',
          maxWidth: 520,
          alignSelf: 'center',
        }}
        action={{
          label: message.actionLabel ?? 'Dismiss',
          onPress: () => {
            const runAction = message.onAction;
            feedback.dismiss();
            runAction?.();
          },
          textColor: '#D6F26A',
          labelStyle: { fontFamily: fontFamily.monoBold, fontSize: 11.5 },
        }}
      >
        <Text
          style={{
            color: '#FBF7EE',
            fontFamily: fontFamily.medium,
            fontSize: 13,
          }}
        >
          {message.message}
        </Text>
      </Snackbar>
    </Portal>
  );
}
