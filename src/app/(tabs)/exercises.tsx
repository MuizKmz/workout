import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { exercises } from '../../data/exercises';
import { workouts } from '../../data/workouts';
import type { WorkoutId } from '../../domain/types';
import { colors, space, display } from '../../theme/colors';

const ORDER: WorkoutId[] = ['upperA', 'lowerA', 'upperB', 'lowerB', 'mobility'];

/** Every exercise, grouped by workout. Tap one for its card and history. */
export default function ExercisesScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Exercises</Text>
        {ORDER.map((wid) => (
          <View key={wid} style={styles.group}>
            <Text style={styles.groupTitle}>{workouts[wid].name}</Text>
            <View style={styles.card}>
              {workouts[wid].items.map((p, i) => {
                const ex = exercises[p.exerciseId];
                return (
                  <Pressable
                    key={ex.id}
                    onPress={() =>
                      router.push({ pathname: '/exercise/[id]', params: { id: ex.id } })
                    }
                    style={({ pressed }) => [
                      styles.row,
                      i > 0 && styles.rowBorder,
                      pressed && { opacity: 0.6 },
                    ]}
                  >
                    <View style={styles.rowText}>
                      <Text style={styles.name}>{ex.name}</Text>
                      <Text style={styles.cue}>{ex.cue}</Text>
                    </View>
                    <Text style={styles.chevron}>›</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: space.md, gap: space.md },
  title: { color: colors.textPrimary, fontSize: 34, ...display },
  group: { gap: space.sm },
  groupTitle: { color: colors.accent, fontSize: 14, fontWeight: '700' },
  card: { backgroundColor: colors.surface, borderRadius: 16, paddingHorizontal: space.md },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: space.sm },
  rowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.outline },
  rowText: { flex: 1, gap: 2 },
  name: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
  cue: { color: colors.textSecondary, fontSize: 13 },
  chevron: { color: colors.textSecondary, fontSize: 22 },
});
