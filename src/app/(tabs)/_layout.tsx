import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Tabs } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlocProvider, useBloc, useBlocState } from '@/core/bloc/react';
import { useOwnedBloc } from '@/core/bloc/useOwnedBloc';
import { useDependencies } from '@/core/di/DependenciesContext';
import { fontFamily } from '@/core/theme/theme';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { AuthBloc } from '@/features/auth/presentation/blocs/AuthBloc';
import {
  TaskListBloc,
  TaskListStarted,
} from '@/features/tasks/presentation/blocs/TaskListBloc';

function TabIcon({
  name,
  focused,
  color,
}: {
  name: keyof typeof MaterialCommunityIcons.glyphMap;
  focused: boolean;
  color: string;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.iconWrap}>
      {focused ? (
        <View style={[styles.activeMark, { backgroundColor: colors.primary }]} />
      ) : null}
      <MaterialCommunityIcons name={name} size={21} color={color} />
    </View>
  );
}

export default function TabsLayout() {
  const auth = useBloc(AuthBloc);
  const authState = useBlocState(auth);
  const user = authState.user;

  if (!user) return null;

  // Re-key by user id so switching accounts always starts from a clean bloc.
  return <TabsShell key={user.id} userId={user.id} />;
}

function TabsShell({ userId }: { userId: string }) {
  const dependencies = useDependencies();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();

  const taskListBloc = useOwnedBloc(
    () =>
      new TaskListBloc(userId, {
        watchTasks: dependencies.tasks.watchTasks,
        setCompleted: dependencies.tasks.setCompleted,
        deleteTask: dependencies.tasks.deleteTask,
      }),
  );

  useEffect(() => {
    taskListBloc.add(new TaskListStarted());
  }, [taskListBloc]);

  return (
    <BlocProvider blocs={[taskListBloc]} disposeOnUnmount={false}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.onSurfaceVariant,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.outline,
            borderTopWidth: 1.5,
            height: 64 + insets.bottom,
            paddingTop: 5,
            paddingBottom: Math.max(insets.bottom, 5),
            elevation: 0,
          },
          tabBarLabelStyle: {
            fontFamily: fontFamily.monoBold,
            fontSize: 8.5,
            lineHeight: 12,
            letterSpacing: 1.1,
            textTransform: 'uppercase',
            marginTop: 0,
            marginBottom: 0,
          },
          sceneStyle: { backgroundColor: colors.background },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Tasks',
            tabBarIcon: ({ focused, color }) => (
              <TabIcon
                name={focused ? 'clipboard-text' : 'clipboard-text-outline'}
                focused={focused}
                color={String(color)}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="insights"
          options={{
            title: 'Insights',
            tabBarIcon: ({ focused, color }) => (
              <TabIcon
                name={focused ? 'chart-donut' : 'chart-donut-variant'}
                focused={focused}
                color={String(color)}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ focused, color }) => (
              <TabIcon
                name={focused ? 'account-circle' : 'account-circle-outline'}
                focused={focused}
                color={String(color)}
              />
            ),
          }}
        />
      </Tabs>
    </BlocProvider>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    width: 42,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeMark: {
    position: 'absolute',
    top: 0,
    width: 14,
    height: 2.5,
    borderRadius: 1,
  },
});
