import { StyleSheet, View } from 'react-native';
import { Skeleton } from '@/shared/components/Skeleton';
import { useAppTheme } from '@/shared/hooks/useAppTheme';

export function TaskListSkeleton({ count = 4 }: { count?: number }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.list} accessibilityLabel="Loading tasks">
      {Array.from({ length: count }, (_, index) => (
        <View
          key={index}
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.outlineVariant,
            },
          ]}
        >
          <Skeleton width={24} height={24} radius={6} />
          <View style={styles.body}>
            <Skeleton width="38%" height={9} radius={2} />
            <Skeleton width="74%" height={15} radius={4} />
            <Skeleton width="94%" height={10} radius={3} />
            <Skeleton width="58%" height={10} radius={3} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    gap: 12,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1.2,
  },
  body: {
    flex: 1,
    gap: 8,
  },
});
