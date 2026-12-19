import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from 'react-native-paper';
import { fontFamily } from '@/core/theme/theme';
import { BrandMark } from './BrandMark';

interface BrandLockupProps {
  color?: string;
  accentColor?: string;
  size?: 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
  tone?: 'brand' | 'glass';
}

/**
 * Wordmark with a deliberate italic cut on “Flow” — the small piece of
 * personality that makes the lockup feel drawn rather than assembled.
 */
export function BrandLockup({
  color = '#17150F',
  accentColor = '#C8441D',
  size = 'md',
  style,
  tone = 'brand',
}: BrandLockupProps) {
  const markSize = size === 'lg' ? 50 : 38;
  return (
    <View style={[styles.row, style]}>
      <BrandMark size={markSize} tone={tone} />
      <Text
        variant={size === 'lg' ? 'headlineSmall' : 'titleLarge'}
        style={[styles.wordmark, { color }]}
        accessibilityLabel="GigFlow"
      >
        Gig
        <Text style={[styles.flow, { color: accentColor }]}>Flow</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  wordmark: {
    fontFamily: fontFamily.displayBold,
    letterSpacing: -0.8,
  },
  flow: {
    fontFamily: fontFamily.displayItalic,
  },
});
