import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { fontFamily } from '@/core/theme/theme';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { AppButton } from './AppButton';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

interface EmptyStateProps {
  icon: IconName;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}

export function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  compact = false,
}: EmptyStateProps) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.container, compact && styles.compact]}>
      <View
        style={[
          styles.stamp,
          {
            backgroundColor: colors.primaryContainer,
            borderColor: colors.primary,
            width: compact ? 58 : 72,
            height: compact ? 58 : 72,
          },
        ]}
      >
        <MaterialCommunityIcons
          name={icon}
          size={compact ? 26 : 32}
          color={colors.primary}
        />
      </View>
      <Text style={[styles.eyebrow, { color: colors.primary }]}>
        NOTHING ON THIS PAGE
      </Text>
      <Text style={[styles.title, { color: colors.onSurface }]}>{title}</Text>
      <Text style={[styles.message, { color: colors.onSurfaceVariant }]}>
        {message}
      </Text>
      {actionLabel && onAction ? (
        <AppButton
          label={actionLabel}
          onPress={onAction}
          icon="plus"
          style={styles.action}
          contentStyle={{ paddingHorizontal: 16 }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 26,
    paddingVertical: 34,
  },
  compact: {
    paddingVertical: 18,
  },
  stamp: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: 14,
    marginBottom: 18,
    transform: [{ rotate: '-3deg' }],
  },
  eyebrow: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8,
    letterSpacing: 1.7,
    marginBottom: 8,
  },
  title: {
    fontFamily: fontFamily.display,
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.5,
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 310,
  },
  action: {
    marginTop: 20,
  },
});
