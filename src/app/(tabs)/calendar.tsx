import { useFocusEffect } from 'expo-router';
import { Glow } from '../../components/Glass';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { exercises } from '../../data/exercises';
import { weekPlan, workouts } from '../../data/workouts';
import { doneByDate, setsOnDate } from '../../db/history';
import { addDays, parseKey, toDateKey, weekDates } from '../../domain/dates';
import { layoutWeek, type DayInfo } from '../../domain/schedule';
import type { WorkoutId } from '../../domain/types';
import { colors, space, display } from '../../theme/colors';

type DayLog = Awaited<ReturnType<typeof setsOnDate>>;

const SHORT: Record<WorkoutId, string> = {
  upperA: 'UA',
  lowerA: 'LA',
  upperB: 'UB',
  lowerB: 'LB',
  mobility: 'Mob',
};

/** Monday-first grid of 6 weeks covering the month. */
function monthGrid(year: number, month: number): Date[][] {
  const first = weekDates(new Date(year, month, 1))[0];
  return Array.from({ length: 6 }, (_, w) => weekDates(addDays(first, w * 7)));
}

export default function CalendarScreen() {
  const db = useSQLiteContext();
  const now = new Date();
  const todayKey = toDateKey(now);
  const [cursor, setCursor] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const grid = useMemo(() => monthGrid(cursor.y, cursor.m), [cursor]);
  const [weeks, setWeeks] = useState<DayInfo[][]>([]);
  const [selected, setSelected] = useState<string>(todayKey);
  const [log, setLog] = useState<DayLog>([]);

  const from = toDateKey(grid[0][0]);
  const to = toDateKey(grid[5][6]);

  useFocusEffect(
    useCallback(() => {
      doneByDate(db, from, to).then((done) => {
        setWeeks(
          grid.map((days) =>
            layoutWeek(
              days.map((d) => ({ date: toDateKey(d), plan: weekPlan[d.getDay()] })),
              todayKey,
              done,
            ),
          ),
        );
      });
    }, [db, from, to, grid, todayKey]),
  );

  useFocusEffect(
    useCallback(() => {
      setsOnDate(db, selected).then(setLog);
    }, [db, selected]),
  );

  const monthName = new Date(cursor.y, cursor.m, 1).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  });
  const shift = (n: number) =>
    setCursor(({ y, m }) => {
      const d = new Date(y, m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const selectedInfo = weeks.flat().find((d) => d.date === selected);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Glow color={colors.lilac} size={340} top={-120} left={150} opacity={0.3} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Pressable onPress={() => shift(-1)} hitSlop={12}>
            <Text style={styles.arrow}>‹</Text>
          </Pressable>
          <Text style={styles.title}>{monthName}</Text>
          <Pressable onPress={() => shift(1)} hitSlop={12}>
            <Text style={styles.arrow}>›</Text>
          </Pressable>
        </View>

        <View style={styles.row}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, i) => (
            <Text key={i} style={styles.weekday}>
              {l}
            </Text>
          ))}
        </View>
        {weeks.map((week, wi) => (
          <View key={wi} style={styles.row}>
            {week.map((d) => {
              const date = parseKey(d.date);
              const inMonth = date.getMonth() === cursor.m;
              const isSel = d.date === selected;
              return (
                <Pressable
                  key={d.date}
                  style={[styles.cell, isSel && styles.cellSelected]}
                  onPress={() => setSelected(d.date)}
                >
                  <Text
                    style={[
                      styles.dayNum,
                      !inMonth && styles.dim,
                      d.date === todayKey && styles.todayNum,
                    ]}
                  >
                    {date.getDate()}
                  </Text>
                  <View style={[styles.dot, dotStyle[d.status]]} />
                  <Text style={[styles.tag, !inMonth && styles.dim]}>
                    {d.workoutId ? SHORT[d.workoutId] : d.status === 'rugby' ? 'Rug' : ''}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}

        <View style={styles.legend}>
          <Legend style={dotStyle.done} label="Done" />
          <Legend style={dotStyle.missed} label="Missed" />
          <Legend style={dotStyle.planned} label="Planned" />
          <Legend style={dotStyle.rugby} label="Rugby / rest" />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {parseKey(selected).toLocaleDateString('en-GB', {
              weekday: 'long',
              day: 'numeric',
              month: 'short',
            })}
          </Text>
          {log.length === 0 && (
            <Text style={styles.dimText}>
              {selectedInfo?.status === 'missed'
                ? `Missed ${workouts[selectedInfo.workoutId ?? 'upperA'].name}. It moves to the next free day.`
                : selectedInfo?.status === 'planned' && selectedInfo.workoutId
                  ? `Planned: ${workouts[selectedInfo.workoutId].name}${selectedInfo.moved ? ' (moved)' : ''}`
                  : selectedInfo?.status === 'rugby'
                    ? 'Touch rugby. No lifting.'
                    : 'Nothing logged.'}
            </Text>
          )}
          {log.map((s, i) => (
            <View key={i} style={styles.logBlock}>
              <Text style={styles.logTitle}>
                {workouts[s.workout_id].name} · {s.mode}
              </Text>
              {groupByExercise(s.sets).map(([exId, sets]) => (
                <Text key={exId} style={styles.logRow}>
                  {exercises[exId]?.name ?? exId}:{' '}
                  {sets
                    .map((x) => (x.weight_kg ? `${x.weight_kg}×${x.reps}` : `${x.reps}`))
                    .join('  ')}
                </Text>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function groupByExercise<T extends { exercise_id: string }>(sets: T[]): [string, T[]][] {
  const map = new Map<string, T[]>();
  for (const s of sets) map.set(s.exercise_id, [...(map.get(s.exercise_id) ?? []), s]);
  return [...map.entries()];
}

function Legend({ style, label }: { style: object; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, style]} />
      <Text style={styles.dimText}>{label}</Text>
    </View>
  );
}

const dotStyle = StyleSheet.create({
  done: { backgroundColor: colors.accent, borderColor: colors.accent },
  missed: { borderColor: colors.warning },
  planned: { borderColor: colors.textSecondary },
  rugby: { borderColor: colors.violet },
  rest: { borderColor: colors.violet },
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: space.md, gap: space.sm },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { color: colors.accent, fontSize: 32, paddingHorizontal: space.sm },
  title: { color: colors.textPrimary, fontSize: 22, ...display },
  row: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center', color: colors.textSecondary, fontSize: 12 },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 10, gap: 3 },
  cellSelected: { backgroundColor: colors.surfaceHigh },
  dayNum: { color: colors.textPrimary, fontSize: 14, fontVariant: ['tabular-nums'] },
  todayNum: { color: colors.accent, fontWeight: '800' },
  dim: { opacity: 0.35 },
  dot: { width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: 'transparent' },
  tag: { color: colors.textSecondary, fontSize: 10, height: 12 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginTop: space.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  card: {
    backgroundColor: colors.glassFill,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: 24,
    padding: space.md,
    gap: space.sm,
    marginTop: space.sm,
  },
  cardTitle: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  dimText: { color: colors.textSecondary, fontSize: 13 },
  logBlock: { gap: 2 },
  logTitle: { color: colors.accent, fontSize: 14, fontWeight: '700' },
  logRow: { color: colors.textPrimary, fontSize: 13, fontVariant: ['tabular-nums'] },
});
