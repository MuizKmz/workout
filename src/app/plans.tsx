import { router } from 'expo-router';
import { Glow } from '../components/Glass';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { demos } from '../data/demos';
import { exercises } from '../data/exercises';
import { weekPlan, workouts } from '../data/workouts';
import { colors, space, display } from '../theme/colors';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
// Show the week Monday first, the way it's trained.
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

/** Every workout plan in the week, with its exercises. Tap an exercise for its demo. */
export default function PlansScreen() {
  const workoutCount = new Set(weekPlan.flatMap((d) => (d.kind === 'workout' ? [d.workoutId] : [])))
    .size;
  const exerciseCount = new Set(
    Object.values(workouts).flatMap((w) => w.items.map((i) => i.exerciseId)),
  ).size;

  return (
    <SafeAreaView style={styles.screen}>
      <Glow color={colors.accent} size={340} top={-120} left={150} opacity={0.3} />
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Your plans</Text>
        <Text style={styles.sub}>
          {workoutCount} workouts · {exerciseCount} exercises · Full, Short and Express
        </Text>

        {WEEK_ORDER.map((dayIndex) => {
          const day = weekPlan[dayIndex];
          if (day.kind !== 'workout') {
            return (
              <View key={dayIndex} style={styles.restRow}>
                <Text style={styles.day}>{DAY_NAMES[dayIndex]}</Text>
                <Text style={styles.restText}>
                  {day.kind === 'rugby' ? 'Rugby / rest' : 'Rest'}
                </Text>
              </View>
            );
          }
          const w = workouts[day.workoutId];
          const sets = w.items.reduce((n, i) => n + i.sets, 0);
          return (
            <View key={dayIndex} style={styles.card}>
              <View style={styles.cardHead}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.day}>{DAY_NAMES[dayIndex]}</Text>
                  <Text style={styles.planName}>{w.name}</Text>
                </View>
                <Text style={styles.meta}>
                  {w.items.length} moves · {sets} sets
                </Text>
              </View>
              {w.items.map((item) => {
                const ex = exercises[item.exerciseId];
                const thumb = demos[ex.id]?.[1];
                return (
                  <Pressable
                    key={ex.id}
                    onPress={() =>
                      router.push({ pathname: '/exercise/[id]', params: { id: ex.id } })
                    }
                    style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
                  >
                    {thumb ? (
                      <Image source={thumb} style={styles.thumb} />
                    ) : (
                      <View style={[styles.thumb, styles.thumbEmpty]} />
                    )}
                    <Text style={styles.exName}>{ex.name}</Text>
                    <Text style={styles.target}>
                      {item.sets}×{item.target}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: space.md, gap: space.md, paddingBottom: space.xl },
  back: { color: colors.accent, fontSize: 16, fontWeight: '600' },
  title: { color: colors.textPrimary, fontSize: 38, ...display },
  sub: { color: colors.textSecondary, fontSize: 14, marginTop: -space.sm },
  card: {
    backgroundColor: colors.glassFill,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    borderRadius: 24,
    padding: space.md,
    gap: space.sm,
  },
  cardHead: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: space.xs },
  day: { color: colors.accent, fontSize: 13, fontWeight: '700' },
  planName: { color: colors.textPrimary, fontSize: 24, ...display },
  meta: { color: colors.textSecondary, fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 48 },
  thumb: { width: 48, height: 36, borderRadius: 10, backgroundColor: colors.surfaceHigh },
  thumbEmpty: { borderWidth: 1, borderColor: colors.outline },
  exName: { flex: 1, color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
  target: { color: colors.textSecondary, fontSize: 13 },
  restRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  restText: { color: colors.textSecondary, fontSize: 14 },
});
