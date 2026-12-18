import { router } from 'expo-router';
import { Glow } from '../../components/Glass';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { demos } from '../../data/demos';
import { exercises } from '../../data/exercises';
import { workouts } from '../../data/workouts';
import type { WorkoutId } from '../../domain/types';
import { colors, space, display } from '../../theme/colors';

const ORDER: WorkoutId[] = ['upperA', 'lowerA', 'upperB', 'lowerB', 'mobility'];

/** Every exercise, grouped by workout. Tap one for its card and history. */
export default function ExercisesScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Glow color={colors.accent} size={340} top={-120} left={150} opacity={0.3} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Exercises</Text>
        <Pressable
          onPress={() => router.push('/plans')}
          style={({ pressed }) => [styles.plans, pressed && { opacity: 0.7 }]}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.plansTitle}>Your plans</Text>
            <Text style={styles.plansSub}>5 workouts across the week</Text>
          </View>
          <Text style={styles.plansChevron}>›</Text>
        </Pressable>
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
                    {demos[ex.id] ? (
                      <Image source={demos[ex.id]?.[1]} style={styles.thumb} />
                    ) : (
                      <View style={[styles.thumb, styles.thumbEmpty]} />
                    )}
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
  title: { color: colors.textPrimary, fontSize: 38, ...display },
  group: { gap: space.sm },
  groupTitle: { color: colors.accent, fontSize: 14, fontWeight: '700' },
  card: {
    backgroundColor: colors.glassFill,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: 24,
    paddingHorizontal: space.md,
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: space.sm },
  rowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.outline },
  rowText: { flex: 1, gap: 2 },
  name: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
  cue: { color: colors.textSecondary, fontSize: 13 },
  chevron: { color: colors.textSecondary, fontSize: 22 },
  thumb: { width: 56, height: 40, borderRadius: 10, backgroundColor: colors.surfaceHigh },
  thumbEmpty: { borderWidth: 1, borderColor: colors.outline },
  plans: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space.md,
    borderRadius: 20,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  plansTitle: { color: colors.textPrimary, fontSize: 17, fontWeight: '800' },
  plansSub: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  plansChevron: { color: colors.accent, fontSize: 26 },
});
