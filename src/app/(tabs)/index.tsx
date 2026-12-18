import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chips } from '../../components/Chips';
import { WeekDots } from '../../components/WeekDots';
import { exercises } from '../../data/exercises';
import { workouts } from '../../data/workouts';
import { startSession } from '../../db/sessions';
import { blockPosition, rirTarget } from '../../domain/block';
import { minutesOfDay, toDateKey } from '../../domain/dates';
import { buildSession, modeLabels } from '../../domain/sessionMode';
import type { SessionMode } from '../../domain/types';
import { useSettings } from '../../state/settings';
import { useWeek } from '../../state/useWeek';
import { colors, space, display } from '../../theme/colors';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** 7 pm is the hard stop: suggest a length from the clock. */
function modeFromClock(now: Date): SessionMode {
  const m = minutesOfDay(now);
  if (m >= 18 * 60 + 40) return 'express';
  if (m >= 18 * 60 + 30) return 'short';
  return 'full';
}

export default function TodayScreen() {
  const db = useSQLiteContext();
  const { settings } = useSettings();
  const now = new Date();
  const todayKey = toDateKey(now);
  const week = useWeek(now);
  const today = week.find((d) => d.date === todayKey);
  const pos = blockPosition(settings.blockStart, settings.blockNumber, now);

  // Check-in
  const [energy, setEnergy] = useState(3);
  const [sleptWell, setSleptWell] = useState(true);
  const [mode, setMode] = useState<SessionMode>(() => modeFromClock(now));
  const lowEnergy = energy <= 2 || (energy === 3 && !sleptWell);

  const workout = today?.workoutId ? workouts[today.workoutId] : null;
  const session = useMemo(
    () => (workout ? buildSession(workout, mode, { week: pos.week, lowEnergy }) : null),
    [workout, mode, pos.week, lowEnergy],
  );

  const movedFrom = (() => {
    if (!today?.moved || !workout) return null;
    const i = week.findIndex(
      (d) => d.base.kind === 'workout' && d.base.workoutId === workout.id && d.date < todayKey,
    );
    return i >= 0 ? DAY_NAMES[(i + 1) % 7] : null;
  })();

  async function start() {
    if (!workout) return;
    const id = await startSession(db, todayKey, workout.id, mode, { energy, sleptWell });
    router.push({
      pathname: '/player',
      params: {
        sessionId: String(id),
        workoutId: workout.id,
        mode,
        week: String(pos.week),
        lowEnergy: lowEnergy ? '1' : '0',
      },
    });
  }

  const title = workout ? workout.name : today?.status === 'rugby' ? 'Touch rugby' : 'Rest day';

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.date}>
          {now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}
          {'  ·  '}Block {pos.block} · Week {pos.week}
        </Text>
        <Text style={styles.title}>{title}</Text>
        {movedFrom && <Text style={styles.note}>Moved from {movedFrom}. No stress.</Text>}
        {pos.deload && workout && (
          <View style={styles.deload}>
            <Text style={styles.deloadText}>Deload week. 2 sets, ~60% weight. Recover.</Text>
          </View>
        )}

        <View style={styles.card}>
          <WeekDots week={week} todayKey={todayKey} />
        </View>

        {today?.status === 'done' && <Text style={styles.doneText}>Done today. Nice work.</Text>}

        {workout && session ? (
          <>
            <View style={styles.card}>
              <Text style={styles.label}>Energy</Text>
              <Chips
                options={[1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) }))}
                value={energy}
                onChange={setEnergy}
              />
              <Text style={styles.label}>Slept well?</Text>
              <Chips
                options={[
                  { value: true, label: 'Yes' },
                  { value: false, label: 'Not really' },
                ]}
                value={sleptWell}
                onChange={setSleptWell}
              />
              <Text style={styles.label}>Time today</Text>
              <Chips
                options={(['express', 'short', 'full'] as SessionMode[]).map((m) => ({
                  value: m,
                  label: `${modeLabels[m].minutes} min`,
                }))}
                value={mode}
                onChange={setMode}
              />
              {lowEnergy && <Text style={styles.note}>Lighter today. One set less.</Text>}
            </View>

            <View style={styles.card}>
              <Text style={styles.label}>
                {modeLabels[mode].label} · {rirTarget(pos.week)}
              </Text>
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
                      {p.workSec ? p.target : `${p.sets} × ${p.target}`}
                    </Text>
                  </View>
                );
              })}
              {session.cooldownMin > 0 && (
                <Text style={styles.meta}>Cool-down · {session.cooldownMin} min</Text>
              )}
            </View>

            <Pressable
              onPress={start}
              style={({ pressed }) => [styles.button, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.buttonText}>
                {today?.status === 'done' ? 'Go again' : 'Start workout'}
              </Text>
            </Pressable>
          </>
        ) : (
          today?.status !== 'done' && (
            <Text style={styles.empty}>
              {today?.status === 'rugby'
                ? 'Rugby night. No legs today. Have fun.'
                : 'Rest day. Recover well.'}
            </Text>
          )
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: space.md, gap: space.md },
  date: { color: colors.textSecondary, fontSize: 13 },
  title: { color: colors.textPrimary, fontSize: 34, ...display },
  note: { color: colors.warning, fontSize: 14 },
  deload: { backgroundColor: colors.surfaceHigh, borderRadius: 12, padding: space.sm },
  deloadText: { color: colors.warning, fontSize: 14, fontWeight: '600' },
  doneText: { color: colors.success, fontSize: 16, fontWeight: '600' },
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: space.md, gap: space.sm },
  label: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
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
