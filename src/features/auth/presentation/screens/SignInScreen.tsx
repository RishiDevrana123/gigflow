import { useRouter, type Href } from 'expo-router';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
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
import { DemoHint } from '../components/DemoHint';
import {
  SignInBloc,
  SignInDemoRequested,
  SignInEmailChanged,
  SignInPasswordChanged,
  SignInPasswordVisibilityToggled,
  SignInSubmitted,
} from '../blocs/SignInBloc';

export function SignInScreen() {
  const dependencies = useDependencies();
  const router = useRouter();
  const { colors } = useAppTheme();
  const bloc = useOwnedBloc(() => new SignInBloc(dependencies.auth.signIn));
  const state = useBlocState(bloc);

  const submit = () => {
    Keyboard.dismiss();
    bloc.add(new SignInSubmitted());
  };

  return (
    <AuthShell
      tagline={'Plan your gigs.\nOwn your day.'}
      title="Welcome back"
      subtitle="Sign in to pick up exactly where you left off."
    >
      {state.errorMessage ? <ErrorBanner message={state.errorMessage} /> : null}

      <DemoHint
        onUseDemo={() => bloc.add(new SignInDemoRequested())}
        loading={state.isSubmitting}
      />

      <AppTextField
        label="Email address"
        value={state.email}
        onChangeText={(value) => bloc.add(new SignInEmailChanged(value))}
        leftIcon="email-outline"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        errorText={state.errors.email}
        testID="signin-email"
      />

      <AppTextField
        label="Password"
        value={state.password}
        onChangeText={(value) => bloc.add(new SignInPasswordChanged(value))}
        leftIcon="lock-outline"
        secureTextEntry={!state.showPassword}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="password"
        textContentType="password"
        returnKeyType="done"
        onSubmitEditing={submit}
        errorText={state.errors.password}
        testID="signin-password"
        right={
          <TextInput.Icon
            icon={state.showPassword ? 'eye-off-outline' : 'eye-outline'}
            onPress={() => bloc.add(new SignInPasswordVisibilityToggled())}
            accessibilityLabel={
              state.showPassword ? 'Hide password' : 'Show password'
            }
            forceTextInputFocus={false}
          />
        }
      />

      <Pressable
        onPress={() =>
          router.push('/(auth)/forgot-password' as Href)
        }
        hitSlop={10}
        style={styles.forgotLink}
        accessibilityRole="button"
        accessibilityLabel="Forgot password"
      >
        <Text style={[styles.forgotText, { color: colors.primary }]}>
          Forgot password?
        </Text>
      </Pressable>

      <AppButton
        label="Sign in"
        onPress={submit}
        loading={state.isSubmitting}
        icon="login-variant"
        testID="signin-submit"
      />

      <View style={styles.dividerRow}>
        <View style={[styles.line, { backgroundColor: colors.outlineVariant }]} />
        <Text style={[styles.dividerText, { color: colors.onSurfaceVariant }]}>
          New to GigFlow?
        </Text>
        <View style={[styles.line, { backgroundColor: colors.outlineVariant }]} />
      </View>

      <AppButton
        label="Create an account"
        mode="outlined"
        tone="ink"
        icon="account-plus-outline"
        onPress={() => router.push('/(auth)/sign-up' as Href)}
        testID="go-to-signup"
      />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  forgotLink: {
    alignSelf: 'flex-end',
    marginTop: -6,
    marginBottom: 2,
  },
  forgotText: {
    fontFamily: fontFamily.monoBold,
    fontSize: 9.5,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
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
