import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { haptics } from '@/core/utils/haptics';
import { fontFamily } from '@/core/theme/theme';
import { useAppTheme } from '@/shared/hooks/useAppTheme';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backIcon?: 'arrow-left' | 'close';
  backLabel?: string;
  right?: ReactNode;
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  backIcon = 'arrow-left',
  backLabel = 'Go back',
  right,
}: ScreenHeaderProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {onBack ? (
          <Pressable
            onPress={() => {
              haptics.selection();
              onBack();
            }}
            style={({ pressed }) => [
              styles.backButton,
              {
                borderColor: colors.outline,
                backgroundColor: pressed ? colors.surfaceVariant : colors.surface,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel={backLabel}
            hitSlop={8}
          >
            <MaterialCommunityIcons
              name={backIcon}
              size={21}
              color={colors.onSurface}
            />
          </Pressable>
        ) : (
          <View style={styles.spacer} />
        )}

        <View style={styles.titles}>
          <Text
            numberOfLines={1}
            style={[styles.title, { color: colors.onSurface }]}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              numberOfLines={1}
              style={[styles.subtitle, { color: colors.onSurfaceVariant }]}
            >
              {subtitle.toUpperCase()}
            </Text>
          ) : null}
        </View>

        <View style={styles.right}>{right}</View>
      </View>
      <View style={[styles.rule, { backgroundColor: colors.outlineVariant }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 0,
    minHeight: 58,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spacer: {
    width: 40,
  },
  titles: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontFamily: fontFamily.display,
    fontSize: 23,
    lineHeight: 27,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: fontFamily.mono,
    fontSize: 8.5,
    letterSpacing: 1.3,
    marginTop: 2,
  },
  right: {
    minWidth: 40,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 8,
  },
  rule: {
    height: StyleSheet.hairlineWidth,
  },
});
