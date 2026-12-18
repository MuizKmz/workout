import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import { Alert, BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Countdown } from '../components/Countdown';
import { ExerciseDemo } from '../components/ExerciseDemo';
import { GlassCard, Glow } from '../components/Glass';
import { Stepper } from '../components/Stepper';
import { exercises } from '../data/exercises';
import { workouts } from '../data/workouts';
import { finishSession, lastSetFor, logSet, setsForSession } from '../db/sessions';
import { getProgress, type Progress } from '../db/settings';
import { LADDER } from '../domain/ladder';
import { buildSession } from '../domain/sessionMode';
import { buildSteps, type Step } from '../domain/steps';
import type { SessionMode, WorkoutId } from '../domain/types';
import { useFeedback } from '../feedback/useFeedback';
import { colors, display, radius, space } from '../theme/colors';

const RIR_OPTIONS = [0, 1, 2, 3, 4];

export default function PlayerScreen() {
  useKeepAwake(); // screen stays on during the workout only; released when you leave
  const db = useSQLiteContext();
  const fx = useFeedback();
  const params = useLocalSearchParams<{
    sessionId: string;
    workoutId: WorkoutId;
    mode: SessionMode;
    week: string;
    lowEnergy: string;
  }>();
  const sessionId = Number(params.sessionId);
  const workout = workouts[params.workoutId];
  const week = Number(params.week) || 3;
  const lowEnergy = params.lowEnergy === '1';
  const deload = week === 5;

  const steps = useMemo(
    () =>
      buildSteps(buildSession(workout, params.mode, { week, lowEnergy }), {
        superset: params.mode !== 'full',
      }),
    [workout, params.mode, week, lowEnergy],
  );
  const [index, setIndex] = useState(0);
  const step: Step | undefined = steps[index];

  // Today's target per exercise, saved by the last summary (ladder rung, weight, note).
  const [targets, setTargets] = useState<Record<string, Progress> | null>(null);
  useEffect(() => {
    (async () => {
      const out: Record<string, Progress> = {};
      for (const item of workout.items)
        out[item.exerciseId] = await getProgress(db, item.exerciseId);
      setTargets(out);
    })();
  }, [db, workout]);

  // Timer state for timed steps (warm-up, rest, holds, cool-down).
  const [endsAt, setEndsAt] = useState(0);
  const [timerStep, setTimerStep] = useState(-1); // which step endsAt belongs to
  const [pausedLeft, setPausedLeft] = useState<number | null>(null);

  // Inputs for a working set.
  const [weight, setWeight] = useState(0);
  const [reps, setReps] = useState(10);
  const [rir, setRir] = useState(2);

  const isTimed = step && step.kind !== 'set';

  // Each time the step changes: start its timer, or pre-fill the set inputs.
  useEffect(() => {
    if (!step) return;
    setPausedLeft(null);
    if (step.kind !== 'set') {
      setEndsAt(Date.now() + step.seconds * 1000);
      setTimerStep(index);
      return;
    }
    if (!targets) return;
    const id = step.item.exerciseId;
    let alive = true;
    (async () => {
      // Later sets copy your previous set today; the first set uses the saved target.
      const today = (await setsForSession(db, sessionId)).filter((s) => s.exercise_id === id);
      const prev = today[today.length - 1] ?? (await lastSetFor(db, id));
      let w = prev?.weight_kg ?? 0;
      if (today.length === 0) {
        const t = targets[id];
        if (t?.nextWeight != null) w = t.nextWeight;
        if (deload) w = Math.round(w * 0.6);
      }
      if (!alive) return;
      setWeight(w);
      setReps(prev?.reps ?? 10);
      setRir(2);
    })();
    return () => {
      alive = false;
    };
  }, [index, step, db, sessionId, targets, deload]);

  // Android back button: ask before leaving a workout.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      confirmQuit();
      return true;
    });
    return () => sub.remove();
  });

  function confirmQuit() {
    Alert.alert('End workout?', 'Sets you logged are kept.', [
      { text: 'Keep going', style: 'cancel' },
      { text: 'End', style: 'destructive', onPress: () => finish() },
    ]);
  }

  async function finish() {
    await finishSession(db, sessionId);
    router.replace({ pathname: '/summary', params: { sessionId: String(sessionId) } });
  }

  function next() {
    if (index + 1 >= steps.length) {
      fx.success();
      finish();
    } else {
      setIndex(index + 1);
    }
  }

  async function onLogSet() {
    if (!step || step.kind !== 'set') return;
    const ex = exercises[step.item.exerciseId];
    await logSet(db, {
      sessionId,
      exerciseId: ex.id,
      setNumber: step.setNumber,
      weightKg: ex.bodyweight ? null : weight,
      reps,
      rir,
    });
    fx.light();
    next();
  }

  function onTick(s: number) {
    if (s >= 1 && s <= 3) fx.tick();
    // Two-sided holds: one long beep at halfway means switch sides.
    if (step?.kind === 'timed' && step.seconds >= 120 && s === step.seconds / 2) fx.go();
  }

  function onTimerDone() {
    fx.go();
    fx.medium();
    next();
  }

  function togglePause() {
    if (pausedLeft === null) {
      setPausedLeft(Math.max(0, endsAt - Date.now()));
    } else {
      setEndsAt(Date.now() + pausedLeft);
      setPausedLeft(null);
    }
  }

  if (!step) return null;
  const progress = index / steps.length;
  const setEx = step.kind === 'set' ? exercises[step.item.exerciseId] : null;
  // One soft light per kind of step: warm for warm-up, violet for rest, cyan for work.
  const glowColor =
    step.kind === 'warmup' || step.kind === 'cooldown'
      ? colors.peach
      : step.kind === 'rest'
        ? colors.violet
        : colors.accent;
  // During rest, preview the next exercise so you can get set up.
  const demoId =
    step.kind === 'set' || step.kind === 'timed'
      ? step.item.exerciseId
      : step.kind === 'rest'
        ? step.next.exerciseId
        : null;

  return (
    <SafeAreaView style={styles.screen}>
      <Glow color={glowColor} size={380} top={60} left={-20} opacity={0.32} />
      <View style={styles.top}>
        <Pressable
          onPress={confirmQuit}
          hitSlop={8}
          style={styles.roundBtn}
          accessibilityRole="button"
          accessibilityLabel="End workout"
        >
          <Text style={styles.roundBtnText}>✕</Text>
        </Pressable>
        <Text style={styles.topTitle}>{workout.name}</Text>
        <Pressable onPress={next} hitSlop={12} style={styles.skip}>
          <Text style={styles.topLink}>Skip</Text>
        </Pressable>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      <View style={styles.body}>
        {demoId && (
          <ExerciseDemo
            key={demoId}
            exerciseId={demoId}
            height={step.kind === 'rest' ? 150 : 180}
          />
        )}
        <StepHeader
          step={step}
          target={step.kind === 'set' ? targets?.[step.item.exerciseId] : undefined}
          deload={deload}
        />

        {isTimed ? (
          <View style={styles.timerBlock}>
            {timerStep === index && (
              <Countdown
                key={index}
                endsAt={endsAt}
                totalSeconds={step.seconds}
                color={glowColor}
                paused={pausedLeft !== null}
                onTick={onTick}
                onDone={onTimerDone}
              />
            )}
            <View style={styles.timerButtons}>
              <Pressable style={styles.secondary} onPress={togglePause}>
                <Text style={styles.secondaryText}>{pausedLeft === null ? 'Pause' : 'Resume'}</Text>
              </Pressable>
              {step.kind === 'rest' && (
                <Pressable
                  style={styles.secondary}
                  onPress={() =>
                    pausedLeft === null
                      ? setEndsAt(endsAt + 15000)
                      : setPausedLeft(pausedLeft + 15000)
                  }
                >
                  <Text style={styles.secondaryText}>+15 s</Text>
                </Pressable>
              )}
            </View>
          </View>
        ) : (
          setEx && (
            <GlassCard style={styles.logBlock}>
              <View style={styles.steppers}>
                {!setEx.bodyweight && (
                  <Stepper
                    label="Weight"
                    unit="kg"
                    value={weight}
                    step={1}
                    max={setEx.maxKg}
                    onChange={setWeight}
                  />
                )}
                <Stepper label="Reps" value={reps} step={1} max={60} onChange={setReps} />
              </View>
              <Text style={styles.rirLabel}>Reps left in the tank</Text>
              <View style={styles.rirRow}>
                {RIR_OPTIONS.map((r) => (
                  <Pressable
                    key={r}
                    onPress={() => setRir(r)}
                    style={[styles.rirChip, rir === r && styles.rirChipActive]}
                  >
                    <Text style={[styles.rirText, rir === r && styles.rirTextActive]}>
                      {r === 4 ? '4+' : r}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </GlassCard>
          )
        )}
      </View>

      {step.kind === 'set' ? (
        <Pressable style={styles.primary} onPress={onLogSet}>
          <Text style={styles.primaryText}>Log set</Text>
        </Pressable>
      ) : (
        <Pressable style={styles.primaryGhost} onPress={next}>
          <Text style={styles.primaryGhostText}>{step.kind === 'rest' ? 'Skip rest' : 'Next'}</Text>
        </Pressable>
      )}
    </SafeAreaView>
  );
}

/** Title, cue and target for the current step. */
function StepHeader({ step, target, deload }: { step: Step; target?: Progress; deload: boolean }) {
  switch (step.kind) {
    case 'warmup':
      return (
        <Header
          kicker="Warm-up"
          title="Get warm"
          sub="Arm circles, hip hinges, bodyweight squats, then a light first set."
        />
      );
    case 'cooldown':
      return (
        <Header
          kicker="Cool-down"
          title="Slow it down"
          sub="Easy stretches. Breathe through the nose."
        />
      );
    case 'rest': {
      const ex = exercises[step.next.exerciseId];
      return (
        <Header
          kicker="Rest"
          title="Breathe"
          sub={`Next: ${ex.name} · set ${step.next.setNumber}`}
        />
      );
    }
    case 'timed': {
      const ex = exercises[step.item.exerciseId];
      const sides = step.seconds >= 120 ? ' Switch sides at the beep.' : '';
      return <Header kicker={step.item.target} title={ex.name} sub={ex.cue + sides} />;
    }
    case 'set': {
      const ex = exercises[step.item.exerciseId];
      const rung = target?.rung ?? 0;
      const level = rung > 0 ? ` · ${LADDER[rung]}` : '';
      const coach = deload
        ? 'Deload: light and smooth.'
        : step.setNumber === 1
          ? (target?.note ?? 'Find a weight that leaves 3 reps in the tank.')
          : null;
      return (
        <Header
          kicker={`${step.superset ? 'Superset · ' : ''}Set ${step.setNumber} of ${step.totalSets} · ${step.item.target}${level}`}
          title={ex.name}
          sub={coach ? `${ex.cue}\n${coach}` : ex.cue}
        />
      );
    }
  }
}

function Header({ kicker, title, sub }: { kicker: string; title: string; sub: string }) {
  return (
    <View style={styles.header}>
      <Text style={styles.kicker}>{kicker}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.sub}>{sub}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: space.md },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.glassFill,
    borderWidth: 1,
    borderColor: colors.glassBorderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundBtnText: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  skip: { minWidth: 44, height: 44, alignItems: 'flex-end', justifyContent: 'center' },
  topTitle: { color: colors.textSecondary, fontSize: 14, fontWeight: '600' },
  topLink: { color: colors.accent, fontSize: 15, fontWeight: '600' },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.glassBorder,
    marginTop: space.sm,
    overflow: 'hidden',
  },
  progressFill: { height: 4, backgroundColor: colors.accent, borderRadius: 2 },
  body: { flex: 1, justifyContent: 'center', gap: space.lg },
  header: { gap: space.sm, alignItems: 'center' },
  kicker: { color: colors.accent, fontSize: 14, fontWeight: '700', textAlign: 'center' },
  title: { color: colors.textPrimary, fontSize: 30, ...display, textAlign: 'center' },
  sub: { color: colors.textSecondary, fontSize: 16, textAlign: 'center' },
  timerBlock: { gap: space.md },
  timerButtons: { flexDirection: 'row', justifyContent: 'center', gap: space.sm },
  secondary: {
    paddingHorizontal: space.lg,
    height: 48,
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.glassBorderStrong,
    backgroundColor: colors.glassFill,
  },
  secondaryText: { color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
  logBlock: { gap: space.md, alignItems: 'center' },
  steppers: { flexDirection: 'row', alignSelf: 'stretch' },
  rirLabel: { color: colors.textSecondary, fontSize: 13 },
  rirRow: { flexDirection: 'row', gap: space.sm },
  rirChip: {
    width: 52,
    height: 46,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.glassBorderStrong,
    backgroundColor: colors.glassFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rirChipActive: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  rirText: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  rirTextActive: { color: colors.accent },
  primary: {
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    height: 62,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accent,
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  primaryText: { color: colors.onAccent, fontSize: 18, fontWeight: '800' },
  primaryGhost: {
    borderRadius: radius.pill,
    height: 62,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.glassBorderStrong,
    backgroundColor: colors.glassFill,
  },
  primaryGhostText: { color: colors.textPrimary, fontSize: 18, fontWeight: '700' },
});
