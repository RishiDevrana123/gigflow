import { useFonts } from 'expo-font';
import { Stack, SplashScreen } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BlocProvider, useBlocState } from '@/core/bloc/react';
import { createDependencies } from '@/core/di/container';
import { DependenciesProvider } from '@/core/di/DependenciesContext';
import { FeedbackCubit } from '@/core/feedback/feedbackCubit';
import { SettingsCubit } from '@/core/settings/settingsCubit';
import {
  darkTheme,
  fontAssets,
  isDarkMode,
  lightTheme,
} from '@/core/theme/theme';
import { BootScreen } from '@/shared/components/BootScreen';
import { SnackbarHost } from '@/shared/components/SnackbarHost';
import { AuthBloc, AuthStarted } from '@/features/auth/presentation/blocs/AuthBloc';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [dependencies] = useState(createDependencies);
  const [authBloc] = useState(
    () => new AuthBloc(dependencies.auth.observeAuthState),
  );
  const [settingsCubit] = useState(
    () => new SettingsCubit(dependencies.settingsRepository),
  );
  const [feedbackCubit] = useState(() => new FeedbackCubit());

  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const authState = useBlocState(authBloc);
  const settings = useBlocState(settingsCubit);
  const systemScheme = useColorScheme();

  useEffect(() => {
    void settingsCubit.load();
    authBloc.add(new AuthStarted());
  }, [authBloc, settingsCubit]);

  const appReady = (fontsLoaded || Boolean(fontError)) && settings.ready;

  useEffect(() => {
    if (!appReady) return;
    void SplashScreen.hideAsync().catch(() => undefined);
  }, [appReady]);

  const isDark = isDarkMode(settings.themeMode, systemScheme ?? null);
  const theme = isDark ? darkTheme : lightTheme;

  return (
    <SafeAreaProvider>
      <DependenciesProvider dependencies={dependencies}>
        <BlocProvider
          blocs={[authBloc, settingsCubit, feedbackCubit]}
          disposeOnUnmount={false}
        >
          <PaperProvider theme={theme}>
            <StatusBar style={isDark ? 'light' : 'dark'} />
            {!appReady || authState.status === 'unknown' ? (
              <BootScreen />
            ) : (
              <RootNavigator authenticated={authState.status === 'authenticated'} />
            )}
            <SnackbarHost />
          </PaperProvider>
        </BlocProvider>
      </DependenciesProvider>
    </SafeAreaProvider>
  );
}

function RootNavigator({ authenticated }: { authenticated: boolean }) {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Stack.Protected guard={authenticated}>
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen
          name="task/new"
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
        <Stack.Screen name="task/[id]/index" />
        <Stack.Screen name="task/[id]/edit" />
      </Stack.Protected>
      <Stack.Protected guard={!authenticated}>
        <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
      </Stack.Protected>
    </Stack>
  );
}
