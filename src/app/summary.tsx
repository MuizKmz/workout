import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard, Glow } from '../components/Glass';
import { exercises } from '../data/exercises';
import { workouts } from '../data/workouts';
import { recentSessionsFor } from '../db/history';
import { getSession, setsForSession, type SetLogRow } from '../db/sessions';
import { getProgress, saveProgress } from '../db/settings';
import { suggest } from '../domain/ladder';
import { colors, display, radius, space } from '../theme/colors';

type Line = {
  exerciseId: string;
  name: string;
  today: SetLogRow[];
  last: SetLogRow[];
  note: string;
  best: boolean;
};

const fmt = (s: SetLogRow) => (s.weight_kg ? `${s.weight_kg}×${s.reps ?? 0}` : `${s.reps ?? 0}`);
const toResult = (s: SetLogRow) => ({ weightKg: s.weight_kg, reps: s.reps, rir: s.rir });
const score = (sets: SetLogRow[]) =>
  Math.max(0, ...sets.map((s) => (s.weight_kg ?? 1) * (s.reps ?? 0)));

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
      const end = session.finished_at ?? Date.now();
      setMinutes(Math.max(1, Math.round((end - session.started_at) / 60000)));

      const sets = await setsForSession(db, id);
      const out: Line[] = [];
      for (const item of workout.items) {
        const today = sets.filter((s) => s.exercise_id === item.exerciseId);
        if (today.length === 0) continue;
        const ex = exercises[item.exerciseId];
        const [last = []] = await recentSessionsFor(db, item.exerciseId, id, 1);
        const { rung } = await getProgress(db, item.exerciseId);
        // Work out next time's target and save it for the player.
        const next = suggest(ex, item.target, rung, today.map(toResult), last.map(toResult), false);
        await saveProgress(
          db,
          item.exerciseId,
          { rung: next.rung, nextWeight: next.weightKg, note: next.note },
          id,
        );
        out.push({
          exerciseId: item.exerciseId,
          name: ex.name,
          today,
          last,
          note: next.note,
          best: last.length > 0 && score(today) > score(last),
        });
      }
      setLines(out);
    })();
  }, [db, sessionId]);

  const totalSets = lines.reduce((n, l) => n + l.today.length, 0);
  const bests = lines.filter((l) => l.best).length;

  const firstBest = lines.find((l) => l.best);

  return (
    <SafeAreaView style={styles.screen}>
      <Glow color={colors.lime} size={460} top={-160} left={-40} opacity={0.28} />
      <Glow color={colors.accent} size={340} top={-60} left={120} opacity={0.22} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.head}>
          <Text style={styles.kicker}>{title} complete</Text>
          <Text style={styles.title}>Done.</Text>
        </View>

        <View style={styles.stats}>
          <Stat value={`${minutes}′`} label="time" />
          <Stat value={String(totalSets)} label="sets" />
          <Stat value={String(bests)} label={bests === 1 ? 'new best' : 'new bests'} />
        </View>

        {firstBest && (
          <View style={styles.best}>
            <Text style={styles.bestTitle}>New best!</Text>
            <Text style={styles.bestSub}>
              {firstBest.name} · {firstBest.today.map(fmt).join('  ')}
            </Text>
          </View>
        )}

        {lines.map((l) => (
          <GlassCard key={l.exerciseId} style={styles.card}>
            <Text style={styles.name}>
              {l.name}
              {l.best ? <Text style={styles.bestTag}> New best!</Text> : null}
            </Text>
            <Text style={styles.row}>Today {l.today.map(fmt).join('  ')}</Text>
            {l.last.length > 0 && (
              <Text style={styles.rowDim}>Last {l.last.map(fmt).join('  ')}</Text>
            )}
            <Text style={styles.hint}>Next time: {l.note}</Text>
          </GlassCard>
        ))}
        {lines.length === 0 && <Text style={styles.empty}>No sets logged. Still counts.</Text>}
      </ScrollView>
      <Pressable style={styles.button} onPress={() => router.replace('/')}>
        <Text style={styles.buttonText}>Back to today</Text>
      </Pressable>
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <GlassCard style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: space.md },
  content: { gap: space.md, paddingBottom: space.lg },
  head: { alignItems: 'center', marginTop: space.xl, gap: 4 },
  kicker: { color: colors.lime, fontSize: 15, fontWeight: '700' },
  title: { color: colors.textPrimary, fontSize: 68, lineHeight: 80, ...display },
  stats: { flexDirection: 'row', gap: space.sm },
  stat: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 14 },
  statValue: { color: colors.textPrimary, fontSize: 28, ...display },
  statLabel: { color: colors.textSecondary, fontSize: 12 },
  best: { backgroundColor: colors.lime, borderRadius: radius.lg, padding: space.md, gap: 2 },
  bestTitle: { color: '#0A1A04', fontSize: 17, fontWeight: '800' },
  bestSub: { color: '#0A1A04', fontSize: 14, fontWeight: '600' },
  card: { gap: 4 },
  name: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  bestTag: { color: colors.success, fontSize: 13, fontWeight: '700' },
  row: { color: colors.textPrimary, fontSize: 14, fontVariant: ['tabular-nums'] },
  rowDim: { color: colors.textSecondary, fontSize: 14, fontVariant: ['tabular-nums'] },
  hint: { color: colors.accent, fontSize: 14, fontWeight: '600', marginTop: 4 },
  empty: { color: colors.textSecondary, fontSize: 15, textAlign: 'center' },
  button: {
    backgroundColor: colors.textPrimary,
    borderRadius: radius.pill,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: colors.background, fontSize: 17, fontWeight: '800' },
});
