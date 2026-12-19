import { useRouter, type Href } from 'expo-router';
import { Keyboard, StyleSheet, View } from 'react-native';
import { Text, TextInput } from 'react-native-paper';
import { useBlocState } from '@/core/bloc/react';
import { useOwnedBloc } from '@/core/bloc/useOwnedBloc';
import { useDependencies } from '@/core/di/DependenciesContext';
import { fontFamily } from '@/core/theme/theme';
import { AppButton } from '@/shared/components/AppButton';
import { AppTextField } from '@/shared/components/AppTextField';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { AuthShell } from '../components/AuthShell';
import { PasswordStrengthMeter } from '../components/PasswordStrengthMeter';
import {
  SignUpBloc,
  SignUpConfirmChanged,
  SignUpEmailChanged,
  SignUpNameChanged,
  SignUpPasswordChanged,
  SignUpPasswordVisibilityToggled,
  SignUpSubmitted,
} from '../blocs/SignUpBloc';

export function SignUpScreen() {
  const dependencies = useDependencies();
  const router = useRouter();
  const { colors } = useAppTheme();
  const bloc = useOwnedBloc(() => new SignUpBloc(dependencies.auth.signUp));
  const state = useBlocState(bloc);

  const submit = () => {
    Keyboard.dismiss();
    bloc.add(new SignUpSubmitted());
  };

  const visibilityToggle = (
    <TextInput.Icon
      icon={state.showPassword ? 'eye-off-outline' : 'eye-outline'}
      onPress={() => bloc.add(new SignUpPasswordVisibilityToggled())}
      accessibilityLabel={state.showPassword ? 'Hide passwords' : 'Show passwords'}
      forceTextInputFocus={false}
    />
  );

  return (
    <AuthShell
      tagline={'More gigs.\nLess chaos.'}
      title="Create your account"
      subtitle="One clear list for every delivery, shift and deadline."
    >
      {state.errorMessage ? <ErrorBanner message={state.errorMessage} /> : null}

      <AppTextField
        label="Full name"
        value={state.displayName}
        onChangeText={(value) => bloc.add(new SignUpNameChanged(value))}
        leftIcon="account-outline"
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        errorText={state.errors.displayName}
        testID="signup-name"
      />

      <AppTextField
        label="Email address"
        value={state.email}
        onChangeText={(value) => bloc.add(new SignUpEmailChanged(value))}
        leftIcon="email-outline"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        errorText={state.errors.email}
        testID="signup-email"
      />

      <View style={styles.passwordBlock}>
        <AppTextField
          label="Password"
          value={state.password}
          onChangeText={(value) => bloc.add(new SignUpPasswordChanged(value))}
          leftIcon="lock-outline"
          secureTextEntry={!state.showPassword}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          errorText={state.errors.password}
          helperText={
            state.password.length === 0
              ? '8+ characters with upper, lower & a number'
              : undefined
          }
          right={visibilityToggle}
          testID="signup-password"
        />
        <PasswordStrengthMeter password={state.password} />
      </View>

      <AppTextField
        label="Confirm password"
        value={state.confirmPassword}
        onChangeText={(value) => bloc.add(new SignUpConfirmChanged(value))}
        leftIcon="lock-check-outline"
        secureTextEntry={!state.showPassword}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
        onSubmitEditing={submit}
        errorText={state.errors.confirmPassword}
        right={visibilityToggle}
        testID="signup-confirm"
      />

      <AppButton
        label="Create account"
        onPress={submit}
        loading={state.isSubmitting}
        icon="account-check-outline"
        testID="signup-submit"
      />

      <View style={styles.dividerRow}>
        <View style={[styles.line, { backgroundColor: colors.outlineVariant }]} />
        <Text style={[styles.dividerText, { color: colors.onSurfaceVariant }]}>
          Already have an account?
        </Text>
        <View style={[styles.line, { backgroundColor: colors.outlineVariant }]} />
      </View>

      <AppButton
        label="Sign in instead"
        mode="outlined"
        tone="ink"
        icon="login-variant"
        onPress={() => router.replace('/(auth)/sign-in' as Href)}
        testID="go-to-signin"
      />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  passwordBlock: {
    gap: 6,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 2,
  },
  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
  dividerText: {
    fontFamily: fontFamily.mono,
    fontSize: 8.5,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
});
