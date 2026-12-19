import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { fontFamily } from '@/core/theme/theme';
import { BrandMark } from './BrandMark';

/** Branded boot screen: ink, paper and one ember line. */
export function BootScreen() {
  return (
    <View style={styles.root} accessibilityLabel="Loading GigFlow">
      <StatusBar style="light" />
      <View pointerEvents="none" style={styles.ruleTop} />
      <View pointerEvents="none" style={styles.ruleSide} />

      <View style={styles.content}>
        <BrandMark size={86} tone="glass" />
        <Text style={styles.wordmark}>
          Gig<Text style={styles.flow}>Flow</Text>
        </Text>
        <Text style={styles.tagline}>PLAN YOUR GIGS · OWN YOUR DAY</Text>
        <ActivityIndicator color="#E2542C" style={styles.spinner} />
      </View>

      <Text style={styles.footer}>EST. 2026 · MADE FOR THE MOVE</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F0E0B',
    paddingHorizontal: 28,
  },
  ruleTop: {
    position: 'absolute',
    top: 54,
    left: 28,
    right: 28,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(251,247,238,0.18)',
  },
  ruleSide: {
    position: 'absolute',
    top: 54,
    bottom: 54,
    right: 28,
    width: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(251,247,238,0.10)',
  },
  content: {
    alignItems: 'center',
  },
  wordmark: {
    color: '#FBF7EE',
    fontFamily: fontFamily.displayBold,
    fontSize: 40,
    letterSpacing: -1.2,
    marginTop: 18,
  },
  flow: {
    color: '#FF7A4D',
    fontFamily: fontFamily.displayItalic,
  },
  tagline: {
    color: 'rgba(251,247,238,0.62)',
    fontFamily: fontFamily.mono,
    fontSize: 9.5,
    letterSpacing: 1.8,
    marginTop: 10,
  },
  spinner: {
    marginTop: 28,
    transform: [{ scale: 0.9 }],
  },
  footer: {
    position: 'absolute',
    bottom: 38,
    color: 'rgba(251,247,238,0.4)',
    fontFamily: fontFamily.mono,
    fontSize: 9,
    letterSpacing: 1.4,
  },
});
