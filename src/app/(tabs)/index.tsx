import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassCard } from '../../components/Glass';
import { HeroPoster } from '../../components/HeroPoster';
import { WeekDots } from '../../components/WeekDots';
import { demos } from '../../data/demos';
import { exercises } from '../../data/exercises';
import { workouts } from '../../data/workouts';
import { startSession } from '../../db/sessions';
import { blockPosition, rirTarget } from '../../domain/block';
import { minutesOfDay, toDateKey } from '../../domain/dates';
import { buildSession, modeLabels } from '../../domain/sessionMode';
import type { SessionMode } from '../../domain/types';
import { useSettings } from '../../state/settings';
import { useWeek } from '../../state/useWeek';
import { colors, display, pastel, radius, space } from '../../theme/colors';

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
  const insets = useSafeAreaInsets();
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
  const totalSets = session ? session.items.reduce((n, p) => n + (p.workSec ? 0 : p.sets), 0) : 0;
  const modes: SessionMode[] = ['express', 'short', 'full'];

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <HeroPoster
          height={340 + insets.top}
          top={
            <View style={[styles.heroTop, { marginTop: insets.top }]}>
              <Text style={styles.date}>
                {now.toLocaleDateString('en-GB', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                })}
              </Text>
              <View style={styles.glassChip}>
                <Text style={styles.chipAccent}>
                  Block {pos.block} · Week {pos.week}
                </Text>
              </View>
            </View>
          }
        >
          <Text style={styles.title}>{title}</Text>
          {workout && session ? (
            <View style={styles.chipRow}>
              <View style={styles.glassChip}>
                <Text style={styles.chipText}>{modeLabels[mode].minutes} min</Text>
              </View>
              <View style={styles.glassChip}>
                <Text style={styles.chipText}>
                  {session.items.length} moves{totalSets ? ` · ${totalSets} sets` : ''}
                </Text>
              </View>
              <View style={styles.glassChip}>
                <Text style={styles.chipText}>{rirTarget(pos.week)}</Text>
              </View>
            </View>
          ) : (
            <Text style={styles.heroSub}>
              {today?.status === 'rugby'
                ? 'Rugby night. No legs today. Have fun.'
                : 'Recover well.'}
            </Text>
          )}
        </HeroPoster>

        <View style={styles.body}>
          {movedFrom && <Text style={styles.note}>Moved from {movedFrom}. No stress.</Text>}
          {pos.deload && workout && (
            <Text style={styles.note}>Deload week. 2 sets, ~60% weight. Recover.</Text>
          )}
          {today?.status === 'done' && <Text style={styles.doneText}>Done today. Nice work.</Text>}

          <GlassCard>
            <WeekDots week={week} todayKey={todayKey} />
          </GlassCard>

          {workout && session && (
            <>
              <GlassCard>
                <Text style={styles.cardTitle}>Quick check-in</Text>
                <View style={styles.tiles}>
                  <CheckTile
                    tone={pastel.cyan}
                    label="Energy"
                    value={`${energy}/5`}
                    onPress={() => setEnergy(energy >= 5 ? 1 : energy + 1)}
                  />
                  <CheckTile
                    tone={pastel.lilac}
                    label="Sleep"
                    value={sleptWell ? 'Good' : 'Poor'}
                    onPress={() => setSleptWell(!sleptWell)}
                  />
                  <CheckTile
                    tone={pastel.peach}
                    label="Time"
                    value={`${modeLabels[mode].minutes}′`}
                    onPress={() => setMode(modes[(modes.indexOf(mode) + 1) % modes.length])}
                  />
                </View>
                <Text style={styles.hint}>
                  {lowEnergy ? 'Lighter today. One set less.' : 'Tap a tile to change it.'}
                </Text>
              </GlassCard>

              <GlassCard style={styles.plan}>
                {session.warmupMin > 0 && (
                  <Text style={styles.meta}>Warm-up · {session.warmupMin} min</Text>
                )}
                {session.items.map((p, i) => {
                  const ex = exercises[p.exerciseId];
                  const thumb = demos[ex.id]?.[1];
                  return (
                    <Pressable
                      key={p.exerciseId}
                      onPress={() =>
                        router.push({ pathname: '/exercise/[id]', params: { id: ex.id } })
                      }
                      style={({ pressed }) => [
                        styles.exRow,
                        i > 0 && styles.exBorder,
                        pressed && { opacity: 0.6 },
                      ]}
                    >
                      {thumb ? (
                        <Image source={thumb} style={styles.thumb} />
                      ) : (
                        <View style={styles.thumb}>
                          <Text style={styles.thumbNum}>{i + 1}</Text>
                        </View>
                      )}
                      <View style={styles.exText}>
                        <Text style={styles.exName}>{ex.name}</Text>
                        <Text style={styles.cue}>{ex.cue}</Text>
                      </View>
                      <Text style={styles.target}>
                        {p.workSec ? p.target : `${p.sets}×${p.target}`}
                      </Text>
                    </Pressable>
                  );
                })}
                {session.cooldownMin > 0 && (
                  <Text style={styles.meta}>Cool-down · {session.cooldownMin} min</Text>
                )}
              </GlassCard>

              <Pressable
                onPress={start}
                style={({ pressed }) => [styles.button, pressed && { opacity: 0.8 }]}
              >
                <Text style={styles.buttonText}>
                  {today?.status === 'done' ? 'Go again' : 'Start workout'}
                </Text>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>
      {/* Keeps the clock and icons readable once the poster scrolls away. */}
      <View style={[styles.statusShade, { height: insets.top }]} />
    </View>
  );
}

/** A pastel check-in tile; tapping it steps to the next value. */
function CheckTile({
  tone,
  label,
  value,
  onPress,
}: {
  tone: { fill: string; ink: string };
  label: string;
  value: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}. Tap to change.`}
      style={({ pressed }) => [
        styles.tile,
        { backgroundColor: tone.fill },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text style={[styles.tileLabel, { color: tone.ink }]}>{label}</Text>
      <Text style={[styles.tileValue, { color: tone.ink }]}>{value}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: space.xl },
  statusShade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { color: '#C8D4D9', fontSize: 14 },
  title: { color: colors.textPrimary, fontSize: 52, lineHeight: 60, ...display },
  heroSub: { color: '#C8D4D9', fontSize: 15 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  glassChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    borderWidth: 1,
    borderColor: colors.glassBorderStrong,
  },
  chipText: { color: colors.textPrimary, fontSize: 13, fontWeight: '600' },
  chipAccent: { color: colors.accent, fontSize: 13, fontWeight: '700' },
  body: { padding: space.md, gap: space.md },
  note: { color: colors.warning, fontSize: 14 },
  doneText: { color: colors.success, fontSize: 16, fontWeight: '600' },
  cardTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: '700' },
  tiles: { flexDirection: 'row', gap: space.sm },
  tile: {
    flex: 1,
    borderRadius: radius.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
    minHeight: 64,
  },
  tileLabel: { fontSize: 12, fontWeight: '600' },
  tileValue: { fontSize: 20, fontWeight: '800', marginTop: 2 },
  hint: { color: colors.textSecondary, fontSize: 12 },
  plan: { gap: 0, paddingVertical: space.sm },
  meta: { color: colors.textSecondary, fontSize: 13, paddingVertical: 6 },
  exRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 12 },
  exBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.glassBorderStrong },
  thumb: {
    width: 52,
    height: 38,
    borderRadius: 10,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbNum: { color: colors.accent, fontSize: 18, ...display },
  exText: { flex: 1, gap: 2 },
  exName: { color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
  cue: { color: colors.textSecondary, fontSize: 13 },
  target: { color: colors.accent, fontSize: 14, fontWeight: '700' },
  button: {
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accent,
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  buttonText: { color: colors.onAccent, fontSize: 17, fontWeight: '800' },
});
