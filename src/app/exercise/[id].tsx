import { router, useLocalSearchParams } from 'expo-router';
import { Glow } from '../../components/Glass';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ExerciseDemo } from '../../components/ExerciseDemo';
import { DEMO_CREDIT, demos, videos } from '../../data/demos';
import { exercises } from '../../data/exercises';
import { exerciseHistory, type ExerciseHistoryPoint } from '../../db/history';
import { getProgress, type Progress } from '../../db/settings';
import { parseKey } from '../../domain/dates';
import { LADDER } from '../../domain/ladder';
import { colors, space, display } from '../../theme/colors';

/** Exercise card: how to do it, where you are on the ladder, and your history. */
export default function ExerciseScreen() {
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const ex = exercises[id];
  const [history, setHistory] = useState<ExerciseHistoryPoint[]>([]);
  const [progress, setProgress] = useState<Progress | null>(null);

  useEffect(() => {
    if (!ex) return;
    exerciseHistory(db, ex.id).then(setHistory);
    getProgress(db, ex.id).then(setProgress);
  }, [db, ex]);

  if (!ex) return null;

  // Chart value: weight for loaded lifts, reps for bodyweight ones.
  const value = (p: ExerciseHistoryPoint) => (ex.bodyweight ? p.reps : p.weightKg);
  const max = Math.max(1, ...history.map(value));
  const isMobility = ex.maxKg === 0 && ex.bodyweight && history.length === 0;

  return (
    <SafeAreaView style={styles.screen}>
      <Glow color={colors.accent} size={340} top={-120} left={150} opacity={0.3} />
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>{ex.name}</Text>

        {(demos[ex.id] || videos[ex.id]) && (
          <View style={{ gap: 6 }}>
            <ExerciseDemo exerciseId={ex.id} height={260} />
            <Text style={styles.dim}>{DEMO_CREDIT}</Text>
          </View>
        )}

        <View style={styles.card}>
          <Field label="Setup" text={ex.setup} />
          <Field label="Focus" text={ex.cue} />
          <Field label="Common mistake" text={ex.mistake} />
        </View>

        {progress && (progress.note || progress.rung > 0) && (
          <View style={styles.card}>
            <Text style={styles.label}>Next time</Text>
            <Text style={styles.big}>
              {progress.nextWeight != null && !ex.bodyweight ? `${progress.nextWeight} kg` : ''}
            </Text>
            {progress.note && <Text style={styles.text}>{progress.note}</Text>}
            <Text style={styles.dim}>
              Ladder: {LADDER[progress.rung]} ({progress.rung + 1} of {LADDER.length})
            </Text>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.label}>{ex.bodyweight ? 'Best reps' : 'Top weight'} per session</Text>
          {history.length === 0 ? (
            <Text style={styles.dim}>
              {isMobility
                ? 'Timed move. Nothing to track.'
                : 'No logs yet. Your first set starts here.'}
            </Text>
          ) : (
            <>
              <View style={styles.chart}>
                {history.map((p, i) => (
                  <View key={i} style={styles.barWrap}>
                    <Text style={styles.barValue}>{value(p)}</Text>
                    <View style={[styles.bar, { height: 6 + (value(p) / max) * 90 }]} />
                  </View>
                ))}
              </View>
              {[...history]
                .reverse()
                .slice(0, 6)
                .map((p, i) => (
                  <View key={i} style={styles.histRow}>
                    <Text style={styles.dim}>
                      {parseKey(p.date).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </Text>
                    <Text style={styles.text}>
                      {ex.bodyweight ? `${p.reps} reps` : `${p.weightKg} kg × ${p.reps}`} · {p.sets}{' '}
                      sets
                    </Text>
                  </View>
                ))}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({ label, text }: { label: string; text: string }) {
  return (
    <View style={{ gap: 2 }}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: space.md, gap: space.md },
  back: { color: colors.accent, fontSize: 16, fontWeight: '600' },
  title: { color: colors.textPrimary, fontSize: 30, ...display },
  card: {
    backgroundColor: colors.glassFill,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: 24,
    padding: space.md,
    gap: space.sm,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  text: { color: colors.textPrimary, fontSize: 15 },
  big: { color: colors.accent, fontSize: 28, fontWeight: '800' },
  dim: { color: colors.textSecondary, fontSize: 13 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 120, paddingTop: 8 },
  barWrap: { flex: 1, alignItems: 'center', gap: 4 },
  bar: { width: '100%', borderRadius: 4, backgroundColor: colors.accent },
  barValue: { color: colors.textSecondary, fontSize: 10, fontVariant: ['tabular-nums'] },
  histRow: { flexDirection: 'row', justifyContent: 'space-between' },
});
