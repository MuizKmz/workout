import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { exercises } from '../data/exercises';
import { workouts } from '../data/workouts';
import { getSession, previousSetsFor, setsForSession, type SetLogRow } from '../db/sessions';
import { nextTimeHint } from '../domain/progress';
import { colors, space } from '../theme/colors';

type Line = {
  exerciseId: string;
  name: string;
  today: SetLogRow[];
  last: SetLogRow[];
  hint: string | null;
};

const fmt = (s: SetLogRow) => `${s.weight_kg ?? 0}×${s.reps ?? 0}`;

export default function SummaryScreen() {
  const db = useSQLiteContext();
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const [minutes, setMinutes] = useState(0);
  const [title, setTitle] = useState('');
  const [lines, setLines] = useState<Line[]>([]);

  useEffect(() => {
    (async () => {
      const id = Number(sessionId);
      const session = await getSession(db, id);
      if (!session) return;
      const workout = workouts[session.workout_id];
      setTitle(workout.name);
      setMinutes(Math.max(1, Math.round(((session.finished_at ?? Date.now()) - session.started_at) / 60000)));

      const sets = await setsForSession(db, id);
      const out: Line[] = [];
      for (const item of workout.items) {
        const today = sets.filter((s) => s.exercise_id === item.exerciseId);
        if (today.length === 0) continue;
        const last = await previousSetsFor(db, item.exerciseId, id);
        const hint = nextTimeHint(
          item.target,
          today.map((s) => ({ weightKg: s.weight_kg, reps: s.reps, rir: s.rir })),
        );
        out.push({ exerciseId: item.exerciseId, name: exercises[item.exerciseId].name, today, last, hint });
      }
      setLines(out);
    })();
  }, [db, sessionId]);

  const totalSets = lines.reduce((n, l) => n + l.today.length, 0);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>{title}</Text>
        <Text style={styles.title}>Done.</Text>
        <Text style={styles.stats}>
          {minutes} min · {totalSets} sets
        </Text>

        {lines.map((l) => (
          <View key={l.exerciseId} style={styles.card}>
            <Text style={styles.name}>{l.name}</Text>
            <Text style={styles.row}>Today  {l.today.map(fmt).join('  ')}</Text>
            {l.last.length > 0 && (
              <Text style={styles.rowDim}>Last   {l.last.map(fmt).join('  ')}</Text>
            )}
            {l.hint && <Text style={styles.hint}>{l.hint}</Text>}
          </View>
        ))}
      </ScrollView>
      <Pressable style={styles.button} onPress={() => router.replace('/')}>
        <Text style={styles.buttonText}>Back to today</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: space.md },
  content: { gap: space.md, paddingBottom: space.lg },
  kicker: { color: colors.accent, fontSize: 14, fontWeight: '700', marginTop: space.lg },
  title: { color: colors.textPrimary, fontSize: 40, fontWeight: '800' },
  stats: { color: colors.textSecondary, fontSize: 16 },
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: space.md, gap: 4 },
  name: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  row: { color: colors.textPrimary, fontSize: 14, fontVariant: ['tabular-nums'] },
  rowDim: { color: colors.textSecondary, fontSize: 14, fontVariant: ['tabular-nums'] },
  hint: { color: colors.success, fontSize: 14, fontWeight: '600', marginTop: 4 },
  button: { backgroundColor: colors.accent, borderRadius: 16, paddingVertical: 18, alignItems: 'center' },
  buttonText: { color: colors.onAccent, fontSize: 18, fontWeight: '800' },
});
