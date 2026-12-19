import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { DEMO_CREDENTIALS, dataMode } from '@/core/config/env';
import { fontFamily } from '@/core/theme/theme';
import { palette } from '@/core/theme/tokens';
import { AppButton } from '@/shared/components/AppButton';
import { useAppTheme } from '@/shared/hooks/useAppTheme';

interface DemoHintProps {
  onUseDemo: () => void;
  loading?: boolean;
}

/**
 * A reviewer's pass. Only rendered on the local demo backend, where Firebase
 * keys are absent and everything is stored on this device.
 */
export function DemoHint({ onUseDemo, loading = false }: DemoHintProps) {
  const { colors, isDark } = useAppTheme();
  if (dataMode !== 'demo') return null;

  const passBg = isDark ? '#2A3316' : palette.lime[200];
  const passLine = isDark ? '#4A5A1E' : '#B9CE78';

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: passBg, borderColor: passLine },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <MaterialCommunityIcons
            name="ticket-confirmation-outline"
            size={15}
            color={isDark ? palette.lime[300] : palette.lime[700]}
          />
          <Text
            style={[
              styles.title,
              { color: isDark ? palette.lime[300] : palette.lime[800] },
            ]}
          >
            DEMO PASS
          </Text>
        </View>
        <Text
          style={[
            styles.local,
            { color: isDark ? palette.lime[300] : palette.lime[700] },
          ]}
        >
          LOCAL · NO SETUP
        </Text>
      </View>

      <Text
        style={[
          styles.description,
          { color: isDark ? palette.lime[200] : palette.lime[800] },
        ]}
      >
        A pre-seeded workspace so you can try every flow without Firebase keys.
      </Text>

      <View
        style={[
          styles.credentials,
          {
            backgroundColor: colors.surface,
            borderColor: isDark ? passLine : '#C9D99A',
          },
        ]}
      >
        <Text style={[styles.credentialText, { color: colors.onSurface }]}>
          {DEMO_CREDENTIALS.email}
        </Text>
        <Text style={[styles.credentialSlash, { color: colors.onSurfaceVariant }]}>
          /
        </Text>
        <Text style={[styles.credentialText, { color: colors.onSurface }]}>
          {DEMO_CREDENTIALS.password}
        </Text>
      </View>

      <AppButton
        label="Use demo account"
        tone="ink"
        icon="arrow-top-right"
        onPress={onUseDemo}
        loading={loading}
        contentStyle={{ height: 44 }}
        labelStyle={{ fontSize: 13.5 }}
        testID="use-demo-account"
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 13,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontFamily: fontFamily.monoBold,
    fontSize: 9.5,
    letterSpacing: 1.5,
  },
  local: {
    fontFamily: fontFamily.mono,
    fontSize: 7.5,
    letterSpacing: 0.8,
  },
  description: {
    fontFamily: fontFamily.regular,
    fontSize: 11.5,
    lineHeight: 16,
  },
  credentials: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  credentialText: {
    fontFamily: fontFamily.mono,
    fontSize: 9.5,
  },
  credentialSlash: {
    fontFamily: fontFamily.mono,
    fontSize: 10,
  },
  button: {
    marginTop: 2,
  },
});
