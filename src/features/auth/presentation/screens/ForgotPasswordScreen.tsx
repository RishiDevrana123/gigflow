import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter, type Href } from 'expo-router';
import { Keyboard, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useBlocState } from '@/core/bloc/react';
import { useOwnedBloc } from '@/core/bloc/useOwnedBloc';
import { dataMode } from '@/core/config/env';
import { useDependencies } from '@/core/di/DependenciesContext';
import { fontFamily } from '@/core/theme/theme';
import { AppButton } from '@/shared/components/AppButton';
import { AppTextField } from '@/shared/components/AppTextField';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { AuthShell } from '../components/AuthShell';
import {
  ForgotEmailChanged,
  ForgotPasswordBloc,
  ForgotPasswordEditRequested,
  ForgotPasswordSubmitted,
} from '../blocs/ForgotPasswordBloc';

export function ForgotPasswordScreen() {
  const dependencies = useDependencies();
  const router = useRouter();
  const { colors } = useAppTheme();
  const bloc = useOwnedBloc(
    () => new ForgotPasswordBloc(dependencies.auth.sendPasswordReset),
  );
  const state = useBlocState(bloc);

  const goToSignIn = () => router.replace('/(auth)/sign-in' as Href);

  if (state.isSent) {
    return (
      <AuthShell
        tagline={'Back on track,\nin no time.'}
        title="Check your inbox"
        subtitle={`If an account exists for ${state.email}, a reset link is on its way.`}
      >
        <View
          style={[
            styles.successIcon,
            {
              backgroundColor: colors.primaryContainer,
              borderColor: colors.primary,
            },
          ]}
        >
          <MaterialCommunityIcons
            name="email-check-outline"
            size={34}
            color={colors.primary}
          />
        </View>
        <Text style={[styles.successText, { color: colors.onSurfaceVariant }]}>
          Open the link in the email to choose a new password. The link expires
          after one hour. Check your spam folder if it doesn’t arrive within a
          minute.
        </Text>
        {dataMode === 'demo' ? (
          <Text
            style={[styles.demoNote, { color: colors.onSurfaceVariant }]}
          >
            Demo mode doesn’t send real emails. Sign in with your existing
            password or use the pre-seeded demo account.
          </Text>
        ) : null}
        <AppButton
          label="Back to sign in"
          icon="arrow-left"
          onPress={goToSignIn}
          testID="forgot-back-to-signin"
        />
        <AppButton
          label="Use a different email"
          mode="text"
          tone="ink"
          onPress={() => bloc.add(new ForgotPasswordEditRequested())}
        />
      </AuthShell>
    );
  }

  const submit = () => {
    Keyboard.dismiss();
    bloc.add(new ForgotPasswordSubmitted());
  };

  return (
    <AuthShell
      tagline={'Back on track,\nin no time.'}
      title="Reset password"
      subtitle="Tell us the email linked to your account and we’ll send a secure reset link."
    >
      {state.error ? <ErrorBanner message={state.error} /> : null}

      <AppTextField
        label="Email address"
        value={state.email}
        onChangeText={(value) => bloc.add(new ForgotEmailChanged(value))}
        leftIcon="email-outline"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={submit}
        errorText={state.error ?? undefined}
        testID="forgot-email"
      />

      <AppButton
        label="Send reset link"
        onPress={submit}
        loading={state.isSubmitting}
        icon="send-outline"
        testID="forgot-submit"
      />

      <AppButton
        label="Back to sign in"
        mode="text"
        tone="ink"
        onPress={goToSignIn}
        testID="forgot-cancel"
      />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  successIcon: {
    width: 72,
    height: 72,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginVertical: 4,
    transform: [{ rotate: '-3deg' }],
  },
  successText: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 21,
    paddingHorizontal: 6,
  },
  demoNote: {
    textAlign: 'center',
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 18,
    opacity: 0.9,
  },
});
