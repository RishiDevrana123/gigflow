import { StyleSheet } from 'react-native';
import { Button, Dialog, Portal, Text } from 'react-native-paper';
import { fontFamily } from '@/core/theme/theme';
import { useAppTheme } from '@/shared/hooks/useAppTheme';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  onConfirm,
  onDismiss,
}: ConfirmDialogProps) {
  const { colors } = useAppTheme();

  return (
    <Portal>
      <Dialog
        visible={visible}
        onDismiss={loading ? () => undefined : onDismiss}
        style={[
          styles.dialog,
          { backgroundColor: colors.surface, borderColor: colors.outline },
        ]}
        dismissable={!loading}
      >
        <Dialog.Title style={[styles.title, { color: colors.onSurface }]}>
          {title}
        </Dialog.Title>
        <Dialog.Content>
          <Text
            style={[styles.message, { color: colors.onSurfaceVariant }]}
          >
            {message}
          </Text>
        </Dialog.Content>
        <Dialog.Actions style={styles.actions}>
          <Button
            onPress={onDismiss}
            disabled={loading}
            textColor={colors.onSurfaceVariant}
            labelStyle={styles.buttonLabel}
          >
            {cancelLabel}
          </Button>
          <Button
            mode="contained"
            onPress={onConfirm}
            loading={loading}
            disabled={loading}
            buttonColor={destructive ? colors.error : colors.primary}
            textColor={destructive ? colors.onError : colors.onPrimary}
            style={styles.confirm}
            labelStyle={styles.buttonLabel}
          >
            {confirmLabel}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({
  dialog: {
    borderRadius: 18,
    borderWidth: 1.5,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  title: {
    fontFamily: fontFamily.display,
    fontSize: 22,
    letterSpacing: -0.5,
  },
  message: {
    fontFamily: fontFamily.regular,
    fontSize: 13.5,
    lineHeight: 20,
  },
  actions: {
    paddingHorizontal: 18,
    paddingBottom: 14,
    gap: 4,
  },
  confirm: {
    borderRadius: 10,
  },
  buttonLabel: {
    fontFamily: fontFamily.semibold,
    fontSize: 14,
  },
});
