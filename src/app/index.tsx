import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ModePicker } from '../components/ModePicker';
import { WeekDots } from '../components/WeekDots';
import { exercises } from '../data/exercises';
import { weekPlan, workouts } from '../data/workouts';
import { finishSession, sessionsBetween, startSession } from '../db/sessions';
import { toDateKey, weekDates } from '../domain/dates';
import { buildSession } from '../domain/sessionMode';
import type { SessionMode } from '../domain/types';
import { colors, space } from '../theme/colors';

// src/app/index.tsx is the "/" route, so this is the first screen you see.
export default function TodayScreen() {
  const db = useSQLiteContext();
  const [mode, setMode] = useState<SessionMode>('full');
  const [doneDates, setDoneDates] = useState<Set<string>>(new Set());

  // Computed once per render of the screen; cheap and needs no state.
  const now = new Date();
  const todayKey = toDateKey(now);
  const days = weekDates(now);
  const plan = weekPlan[now.getDay()];
  const workout = plan.kind === 'workout' ? workouts[plan.workoutId] : null;

  // useMemo: only rebuild the session list when the workout or mode changes.
  const session = useMemo(() => (workout ? buildSession(workout, mode) : null), [workout, mode]);

  // Reload this week's finished sessions whenever the screen comes into focus.
  // useCallback keeps the same function between renders unless a dependency
  // changes, so useFocusEffect doesn't re-run on every render.
  const weekFrom = toDateKey(days[0]);
  const weekTo = toDateKey(days[6]);
  const loadWeek = useCallback(() => {
    sessionsBetween(db, weekFrom, weekTo).then((rows) =>
      setDoneDates(new Set(rows.map((r) => r.date))),
    );
  }, [db, weekFrom, weekTo]);
  useFocusEffect(loadWeek);

  const doneToday = doneDates.has(todayKey);

  // Temporary: the workout player comes in step 2. For now this logs the
  // session as done so you can see SQLite and the week dots working.
  async function markDone() {
    if (!workout) return;
    const id = await startSession(db, todayKey, workout.id, mode);
    await finishSession(db, id);
    loadWeek();
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.date}>
          {now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}
        </Text>
        <Text style={styles.title}>
          {workout ? workout.name : plan.kind === 'rugby' ? 'Touch rugby' : 'Rest day'}
        </Text>

        <View style={styles.card}>
          <WeekDots days={days} doneDates={doneDates} todayKey={todayKey} />
        </View>

        {workout && session ? (
          <>
            <ModePicker value={mode} onChange={setMode} />

            <View style={styles.card}>
              {session.warmupMin > 0 && (
                <Text style={styles.meta}>Warm-up · {session.warmupMin} min</Text>
              )}
              {session.items.map((p) => {
                const ex = exercises[p.exerciseId];
                return (
                  <View key={p.exerciseId} style={styles.exRow}>
                    <View style={styles.exText}>
                      <Text style={styles.exName}>{ex.name}</Text>
                      <Text style={styles.cue}>{ex.cue}</Text>
                    </View>
                    <Text style={styles.target}>
                      {p.sets} × {p.target}
                    </Text>
                  </View>
                );
              })}
              {session.cooldownMin > 0 && (
                <Text style={styles.meta}>Cool-down · {session.cooldownMin} min</Text>
              )}
            </View>

            <Pressable
              onPress={markDone}
              disabled={doneToday}
              style={({ pressed }) => [
                styles.button,
                (pressed || doneToday) && { opacity: 0.6 },
              ]}
            >
              <Text style={styles.buttonText}>{doneToday ? 'Done today' : 'Mark as done'}</Text>
            </Pressable>
          </>
        ) : (
          <Text style={styles.empty}>
            {plan.kind === 'rugby' ? 'No legs today. Have fun out there.' : 'Rest day. Recover well.'}
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: space.md, gap: space.md },
  date: { color: colors.textSecondary, fontSize: 14 },
  title: { color: colors.textPrimary, fontSize: 32, fontWeight: '800' },
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: space.md, gap: space.sm },
  meta: { color: colors.textSecondary, fontSize: 13 },
  exRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.outline,
    gap: space.sm,
  },
  exText: { flex: 1, gap: 2 },
  exName: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
  cue: { color: colors.textSecondary, fontSize: 13 },
  target: { color: colors.accent, fontSize: 14, fontWeight: '600' },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 16,
    paddingVertical: space.md,
    alignItems: 'center',
  },
  buttonText: { color: colors.onAccent, fontSize: 17, fontWeight: '700' },
  empty: { color: colors.textSecondary, fontSize: 16, textAlign: 'center', marginTop: space.xl },
});
