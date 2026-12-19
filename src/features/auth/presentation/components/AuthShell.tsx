import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fontFamily } from '@/core/theme/theme';
import { shadows } from '@/core/theme/tokens';
import { BrandLockup } from '@/shared/components/AppLogo';
import { useAppTheme } from '@/shared/hooks/useAppTheme';

interface AuthShellProps {
  tagline: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

/**
 * Auth is the first page of the notebook: a masthead, a big editorial line,
 * then one crisp form card. No gradients, no floating orbs.
 */
export function AuthShell({
  tagline,
  title,
  subtitle,
  children,
}: AuthShellProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const lines = tagline.split('\n');

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            {
              paddingTop: insets.top + 20,
              paddingBottom: insets.bottom + 28,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.inner}>
            <View style={styles.masthead}>
              <BrandLockup
                color={colors.onSurface}
                accentColor={colors.primary}
                tone={isDark ? 'glass' : 'brand'}
              />
              <Text style={[styles.issue, { color: colors.onSurfaceVariant }]}>
                EST. 2026
              </Text>
            </View>
            <View
              style={[styles.topRule, { backgroundColor: colors.outlineVariant }]}
            />

            <View style={styles.hero}>
              <View style={styles.eyebrowRow}>
                <View
                  style={[styles.eyebrowBar, { backgroundColor: colors.primary }]}
                />
                <Text style={[styles.eyebrow, { color: colors.primary }]}>
                  GIG WORK, SORTED
                </Text>
              </View>
              <Text style={[styles.tagline, { color: colors.onSurface }]}>
                {lines[0]}
              </Text>
              {lines[1] ? (
                <Text style={[styles.taglineItalic, { color: colors.primary }]}>
                  {lines[1]}
                </Text>
              ) : null}
              <Text style={[styles.heroNote, { color: colors.onSurfaceVariant }]}>
                A field notebook for deliveries, shifts and everything in
                between.
              </Text>
            </View>

            <View
              style={[
                styles.card,
                shadows.floating,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.outline,
                },
              ]}
            >
              <Text style={[styles.cardEyebrow, { color: colors.primary }]}>
                SECURE ACCESS
              </Text>
              <Text style={[styles.title, { color: colors.onSurface }]}>
                {title}
              </Text>
              <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
                {subtitle}
              </Text>
              <View style={styles.form}>{children}</View>
            </View>

            <View style={styles.secureRow}>
              <MaterialCommunityIcons
                name="shield-lock-outline"
                size={13}
                color={colors.onSurfaceVariant}
              />
              <Text
                style={[styles.secureText, { color: colors.onSurfaceVariant }]}
              >
                ENCRYPTED IN TRANSIT · YOUR DATA STAYS YOURS
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  inner: {
    width: '100%',
    maxWidth: 460,
  },
  masthead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  issue: {
    fontFamily: fontFamily.mono,
    fontSize: 9,
    letterSpacing: 1.4,
  },
  topRule: {
    height: StyleSheet.hairlineWidth,
    marginTop: 16,
  },
  hero: {
    marginTop: 30,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  eyebrowBar: {
    width: 22,
    height: 2,
  },
  eyebrow: {
    fontFamily: fontFamily.monoBold,
    fontSize: 9.5,
    letterSpacing: 1.9,
  },
  tagline: {
    fontFamily: fontFamily.display,
    fontSize: 40,
    lineHeight: 43,
    letterSpacing: -1.3,
  },
  taglineItalic: {
    fontFamily: fontFamily.displayItalic,
    fontSize: 40,
    lineHeight: 43,
    letterSpacing: -1.3,
  },
  heroNote: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 12,
    maxWidth: 320,
  },
  card: {
    marginTop: 26,
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 20,
  },
  cardEyebrow: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8.5,
    letterSpacing: 1.7,
    marginBottom: 8,
  },
  title: {
    fontFamily: fontFamily.display,
    fontSize: 27,
    lineHeight: 31,
    letterSpacing: -0.7,
  },
  subtitle: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
  },
  form: {
    marginTop: 18,
    gap: 14,
  },
  secureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 20,
    paddingHorizontal: 8,
  },
  secureText: {
    fontFamily: fontFamily.mono,
    fontSize: 8,
    letterSpacing: 0.9,
    textAlign: 'center',
  },
});
