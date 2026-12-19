import type { ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useAppTheme } from '@/shared/hooks/useAppTheme';

interface ScreenProps {
  children: ReactNode;
  edges?: readonly Edge[];
  style?: StyleProp<ViewStyle>;
  background?: string;
}

export function Screen({
  children,
  edges = ['top'],
  style,
  background,
}: ScreenProps) {
  const { colors } = useAppTheme();
  return (
    <SafeAreaView
      edges={edges}
      style={[
        styles.root,
        { backgroundColor: background ?? colors.background },
        style,
      ]}
    >
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
