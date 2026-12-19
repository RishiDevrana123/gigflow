import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import Constants from 'expo-constants';
import { StatusBar } from 'expo-status-bar';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Switch, Text } from 'react-native-paper';
import { useBloc, useBlocState } from '@/core/bloc/react';
import { dataMode } from '@/core/config/env';
import { useDependencies } from '@/core/di/DependenciesContext';
import { FeedbackCubit } from '@/core/feedback/feedbackCubit';
import { SettingsCubit } from '@/core/settings/settingsCubit';
import type { ThemeMode } from '@/core/theme/theme';
import { fontFamily } from '@/core/theme/theme';
import { palette } from '@/core/theme/tokens';
import { haptics } from '@/core/utils/haptics';
import { Avatar } from '@/shared/components/Avatar';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { Screen } from '@/shared/components/Screen';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type { AppUser } from '@/features/auth/domain/entities/AppUser';

interface ProfileScreenProps {
  user: AppUser;
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeading}>
        <View
          style={[styles.sectionBar, { backgroundColor: colors.primary }]}
        />
        <Text style={[styles.sectionLabel, { color: colors.onSurfaceVariant }]}>
          {title.toUpperCase()}
        </Text>
      </View>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.outlineVariant },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const THEME_OPTIONS: {
  value: ThemeMode;
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
}[] = [
  { value: 'system', label: 'System', icon: 'theme-light-dark' },
  { value: 'light', label: 'Light', icon: 'white-balance-sunny' },
  { value: 'dark', label: 'Dark', icon: 'weather-night' },
];

function ThemeSelector({
  value,
  onChange,
}: {
  value: ThemeMode;
  onChange: (mode: ThemeMode) => void;
}) {
  const { colors } = useAppTheme();
  return (
    <View
      style={[
        styles.themeSelector,
        {
          backgroundColor: colors.surfaceVariant,
          borderColor: colors.outlineVariant,
        },
      ]}
    >
      {THEME_OPTIONS.map((option) => {
        const selected = value === option.value;
        const foreground = selected ? colors.surface : colors.onSurfaceVariant;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}
            testID={`theme-${option.value}`}
            style={({ pressed }) => [
              styles.themeOption,
              selected && { backgroundColor: colors.onSurface },
              { opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <MaterialCommunityIcons
              name={option.icon}
              size={15}
              color={foreground}
            />
            <Text
              style={[styles.themeOptionLabel, { color: foreground }]}
              numberOfLines={1}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function SettingRow({
  icon,
  title,
  subtitle,
  right,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.row}>
      <View
        style={[
          styles.rowIcon,
          {
            backgroundColor: colors.surfaceVariant,
            borderColor: colors.outlineVariant,
          },
        ]}
      >
        <MaterialCommunityIcons
          name={icon}
          size={17}
          color={colors.onSurfaceVariant}
        />
      </View>
      <View style={styles.rowCopy}>
        <Text style={[styles.rowTitle, { color: colors.onSurface }]}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={[styles.rowSubtitle, { color: colors.onSurfaceVariant }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

export function ProfileScreen({ user }: ProfileScreenProps) {
  const dependencies = useDependencies();
  const feedback = useBloc(FeedbackCubit);
  const settings = useBloc(SettingsCubit);
  const settingsState = useBlocState(settings);
  const { colors, isDark } = useAppTheme();

  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [busyAction, setBusyAction] = useState<'signout' | 'reset' | null>(
    null,
  );

  const isDemo = dataMode === 'demo';
  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        year: 'numeric',
      })
    : 'Recently';

  const passBg = isDark ? palette.ink[100] : palette.ink[900];
  const passInk = isDark ? palette.ink[900] : palette.ink[50];
  const passMuted = isDark
    ? 'rgba(23, 21, 15, 0.64)'
    : 'rgba(251, 247, 238, 0.64)';
  const passRule = isDark
    ? 'rgba(23, 21, 15, 0.16)'
    : 'rgba(251, 247, 238, 0.18)';
  const passAccent = isDark ? palette.ember[600] : palette.lime[300];
  const memberNo = `GF-${user.id.replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase() || '000001'}`;

  const handleSignOut = async () => {
    setConfirmSignOut(false);
    setBusyAction('signout');
    const result = await dependencies.auth.signOut.execute();
    setBusyAction(null);
    if (!result.ok) {
      feedback.error(result.failure.message);
      return;
    }
    haptics.light();
    feedback.show('Signed out. See you soon!', 'info');
  };

  const handleReset = async () => {
    if (!dependencies.resetDemoData) return;
    setConfirmReset(false);
    setBusyAction('reset');
    try {
      await dependencies.resetDemoData(user.id);
      haptics.success();
      feedback.success('Demo tasks restored to their original state.');
    } catch {
      feedback.error('Couldn’t reset demo data. Please try again.');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <Screen edges={['top']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.column}>
          <View style={styles.header}>
            <View style={styles.eyebrowRow}>
              <View
                style={[styles.eyebrowBar, { backgroundColor: colors.primary }]}
              />
              <Text style={[styles.eyebrow, { color: colors.primary }]}>
                MEMBER FOLDER
              </Text>
            </View>
            <Text style={[styles.title, { color: colors.onSurface }]}>
              Profile
            </Text>
            <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
              Account, appearance and workspace.
            </Text>
          </View>

          {/* Member pass */}
          <View
            style={[
              styles.identityCard,
              {
                backgroundColor: passBg,
                borderColor: isDark ? palette.ink[700] : palette.ink[800],
              },
            ]}
          >
            <View style={styles.passTopRow}>
              <Text style={[styles.passEyebrow, { color: passAccent }]}>
                FIELD PASS · {isDemo ? 'LOCAL EDITION' : 'CLOUD EDITION'}
              </Text>
              <Text style={[styles.passNumber, { color: passMuted }]}>
                {memberNo}
              </Text>
            </View>

            <View style={styles.identityRow}>
              <Avatar name={user.displayName || user.email} size={58} />
              <View style={styles.identityCopy}>
                <Text
                  style={[styles.identityName, { color: passInk }]}
                  numberOfLines={1}
                >
                  {user.displayName || 'Gig worker'}
                </Text>
                <Text
                  style={[styles.identityEmail, { color: passMuted }]}
                  numberOfLines={1}
                >
                  {user.email}
                </Text>
              </View>
            </View>

            <View style={[styles.passRule, { backgroundColor: passRule }]} />

            <View style={styles.badgesRow}>
              <View style={[styles.badge, { borderColor: passRule }]}>
                <MaterialCommunityIcons
                  name={isDemo ? 'database-outline' : 'cloud-check-outline'}
                  size={12}
                  color={passAccent}
                />
                <Text style={[styles.badgeText, { color: passAccent }]}>
                  {isDemo ? 'DEMO BACKEND' : 'FIREBASE SYNCED'}
                </Text>
              </View>
              <View style={[styles.badge, { borderColor: passRule }]}>
                <MaterialCommunityIcons
                  name="calendar-account-outline"
                  size={12}
                  color={passMuted}
                />
                <Text style={[styles.badgeText, { color: passMuted }]}>
                  JOINED {memberSince.toUpperCase()}
                </Text>
              </View>
            </View>
          </View>

          <SectionCard title="Appearance">
            <View style={styles.themeBlock}>
              <Text style={[styles.rowTitle, { color: colors.onSurface }]}>
                Theme
              </Text>
              <Text
                style={[styles.rowSubtitle, { color: colors.onSurfaceVariant }]}
              >
                Match your device or pick a side.
              </Text>
              <ThemeSelector
                value={settingsState.themeMode}
                onChange={(mode) => {
                  haptics.selection();
                  settings.setThemeMode(mode);
                }}
              />
            </View>
            <View
              style={[styles.divider, { backgroundColor: colors.outlineVariant }]}
            />
            <SettingRow
              icon="vibrate"
              title="Haptic feedback"
              subtitle="Subtle taps when completing or deleting tasks"
              right={
                <Switch
                  value={settingsState.hapticsEnabled}
                  onValueChange={(value) => {
                    settings.setHapticsEnabled(value);
                    if (value) haptics.selection();
                  }}
                  color={colors.primary}
                  accessibilityLabel="Toggle haptic feedback"
                />
              }
            />
          </SectionCard>

          <SectionCard title="Workspace">
            {isDemo && dependencies.resetDemoData ? (
              <>
                <Pressable
                  onPress={() => {
                    if (busyAction) return;
                    haptics.selection();
                    setConfirmReset(true);
                  }}
                  disabled={busyAction !== null}
                  style={({ pressed }) => [
                    styles.actionRow,
                    { opacity: pressed || busyAction ? 0.65 : 1 },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Reset demo data"
                  testID="reset-demo-data"
                >
                  <View
                    style={[
                      styles.rowIcon,
                      {
                        backgroundColor: colors.primaryContainer,
                        borderColor: colors.primary,
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="restore"
                      size={17}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.rowCopy}>
                    <Text style={[styles.rowTitle, { color: colors.onSurface }]}>
                      {busyAction === 'reset'
                        ? 'Restoring tasks…'
                        : 'Reset demo data'}
                    </Text>
                    <Text
                      style={[
                        styles.rowSubtitle,
                        { color: colors.onSurfaceVariant },
                      ]}
                    >
                      Restore the original seeded tasks for this account.
                    </Text>
                  </View>
                  <MaterialCommunityIcons
                    name="arrow-top-right"
                    size={18}
                    color={colors.onSurfaceVariant}
                  />
                </Pressable>
                <View
                  style={[
                    styles.divider,
                    { backgroundColor: colors.outlineVariant },
                  ]}
                />
              </>
            ) : null}

            <Pressable
              onPress={() => {
                if (busyAction) return;
                haptics.selection();
                setConfirmSignOut(true);
              }}
              disabled={busyAction !== null}
              style={({ pressed }) => [
                styles.actionRow,
                { opacity: pressed || busyAction ? 0.65 : 1 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Sign out"
              testID="sign-out"
            >
              <View
                style={[
                  styles.rowIcon,
                  {
                    backgroundColor: colors.errorContainer,
                    borderColor: colors.error,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name="logout"
                  size={17}
                  color={colors.error}
                />
              </View>
              <View style={styles.rowCopy}>
                <Text style={[styles.rowTitle, { color: colors.error }]}>
                  {busyAction === 'signout' ? 'Signing out…' : 'Sign out'}
                </Text>
                <Text
                  style={[
                    styles.rowSubtitle,
                    { color: colors.onSurfaceVariant },
                  ]}
                >
                  {isDemo
                    ? 'Your demo tasks stay saved on this device.'
                    : 'Your tasks stay safely synced to your account.'}
                </Text>
              </View>
              <MaterialCommunityIcons
                name="arrow-top-right"
                size={18}
                color={colors.onSurfaceVariant}
              />
            </Pressable>
          </SectionCard>

          <SectionCard title="About">
            <SettingRow
              icon="information-outline"
              title="Version"
              subtitle="GigFlow for iOS, Android & web"
              right={
                <Text
                  style={[styles.version, { color: colors.onSurfaceVariant }]}
                >
                  v{Constants.expoConfig?.version ?? '1.0.0'}
                </Text>
              }
            />
            <View
              style={[styles.divider, { backgroundColor: colors.outlineVariant }]}
            />
            <SettingRow
              icon="layers-triple-outline"
              title="Architecture"
              subtitle="Clean Architecture · Bloc state management · Expo Router"
            />
            <View
              style={[styles.divider, { backgroundColor: colors.outlineVariant }]}
            />
            <SettingRow
              icon="shield-check-outline"
              title="Data & privacy"
              subtitle={
                isDemo
                  ? 'Demo data never leaves this device. Add Firebase keys to sync in real time.'
                  : 'Tasks are scoped per user in Firestore security rules.'
              }
            />
          </SectionCard>

          <View style={styles.footerWrap}>
            <View
              style={[styles.footerRule, { backgroundColor: colors.outlineVariant }]}
            />
            <Text
              style={[styles.footerKicker, { color: colors.primary }]}
            >
              GIGFLOW · FIELD EDITION
            </Text>
            <Text style={[styles.footer, { color: colors.onSurfaceVariant }]}>
              Built with care for gig workers who keep the city moving.
            </Text>
          </View>
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={confirmSignOut}
        title="Sign out?"
        message="You’ll need to enter your email and password again to get back to your tasks."
        confirmLabel="Sign out"
        destructive
        onDismiss={() => setConfirmSignOut(false)}
        onConfirm={() => void handleSignOut()}
      />

      <ConfirmDialog
        visible={confirmReset}
        title="Reset demo data?"
        message="This replaces your current demo tasks with the original seeded set. Any changes you made will be lost."
        confirmLabel="Reset tasks"
        destructive
        onDismiss={() => setConfirmReset(false)}
        onConfirm={() => void handleReset()}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 120,
    paddingTop: 8,
  },
  column: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    gap: 18,
  },
  header: {
    marginBottom: 2,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 8,
  },
  eyebrowBar: {
    width: 18,
    height: 2,
  },
  eyebrow: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8.5,
    letterSpacing: 1.5,
  },
  title: {
    fontFamily: fontFamily.display,
    fontSize: 34,
    lineHeight: 39,
    letterSpacing: -1,
  },
  subtitle: {
    fontFamily: fontFamily.regular,
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 3,
  },
  identityCard: {
    borderRadius: 16,
    borderWidth: 1.2,
    padding: 16,
  },
  passTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 14,
  },
  passEyebrow: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8,
    letterSpacing: 1.4,
    flexShrink: 1,
  },
  passNumber: {
    fontFamily: fontFamily.mono,
    fontSize: 8.5,
    letterSpacing: 0.8,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  identityCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  identityName: {
    fontFamily: fontFamily.display,
    fontSize: 23,
    lineHeight: 28,
    letterSpacing: -0.5,
  },
  identityEmail: {
    fontFamily: fontFamily.regular,
    fontSize: 12.5,
  },
  passRule: {
    height: StyleSheet.hairlineWidth,
    marginTop: 15,
    marginBottom: 11,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 5,
    borderWidth: 1,
  },
  badgeText: {
    fontFamily: fontFamily.monoBold,
    fontSize: 7.5,
    letterSpacing: 0.7,
  },
  section: {
    gap: 8,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginLeft: 2,
  },
  sectionBar: {
    width: 12,
    height: 2,
  },
  sectionLabel: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8.5,
    letterSpacing: 1.5,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1.2,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  themeBlock: {
    paddingVertical: 12,
    gap: 3,
  },
  themeSelector: {
    marginTop: 10,
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  themeOption: {
    flex: 1,
    height: 38,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 4,
  },
  themeOptionLabel: {
    fontFamily: fontFamily.semibold,
    fontSize: 12.5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowCopy: {
    flex: 1,
    gap: 1,
  },
  rowTitle: {
    fontFamily: fontFamily.semibold,
    fontSize: 14,
  },
  rowSubtitle: {
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  version: {
    fontFamily: fontFamily.monoBold,
    fontSize: 10.5,
    letterSpacing: 0.4,
  },
  footerWrap: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 4,
    gap: 6,
  },
  footerRule: {
    alignSelf: 'stretch',
    height: StyleSheet.hairlineWidth,
    marginBottom: 8,
  },
  footerKicker: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8.5,
    letterSpacing: 1.6,
  },
  footer: {
    fontFamily: fontFamily.regular,
    fontSize: 11.5,
    textAlign: 'center',
    lineHeight: 17,
  },
});
