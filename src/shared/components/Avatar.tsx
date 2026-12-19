import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from 'react-native-paper';
import { fontFamily } from '@/core/theme/theme';
import { haptics } from '@/core/utils/haptics';
import { useAppTheme } from '@/shared/hooks/useAppTheme';

interface AvatarProps {
  name: string;
  size?: number;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

const initialsFrom = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'GF';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
};

/**
 * A square “stamp” avatar with an ink edge and a tiny ember status dot. The
 * shape matches the brand mark and reads as part of the same system.
 */
export function Avatar({
  name,
  size = 44,
  onPress,
  accessibilityLabel = 'Open profile',
  style,
}: AvatarProps) {
  const { colors } = useAppTheme();
  const dot = Math.max(9, Math.round(size * 0.22));

  const inner = (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.28),
          backgroundColor: colors.surface,
          borderColor: colors.onSurface,
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.initials,
          { color: colors.onSurface, fontSize: Math.round(size * 0.34) },
        ]}
      >
        {initialsFrom(name)}
      </Text>
      <View
        style={[
          styles.dot,
          {
            width: dot,
            height: dot,
            borderRadius: dot / 2,
            backgroundColor: colors.primary,
            borderColor: colors.surface,
          },
        ]}
      />
    </View>
  );

  if (!onPress) {
    return <View accessibilityLabel={`Avatar for ${name}`}>{inner}</View>;
  }

  return (
    <Pressable
      onPress={() => {
        haptics.selection();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => ({ opacity: pressed ? 0.72 : 1 })}
    >
      {inner}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  initials: {
    fontFamily: fontFamily.display,
    letterSpacing: -0.4,
  },
  dot: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    borderWidth: 2,
  },
});
