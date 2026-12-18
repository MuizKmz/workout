import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import { Alert, BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Countdown } from '../components/Countdown';
import { Stepper } from '../components/Stepper';
import { exercises } from '../data/exercises';
import { workouts } from '../data/workouts';
import { finishSession, lastSetFor, logSet } from '../db/sessions';
import { buildSession } from '../domain/sessionMode';
import { buildSteps, type Step } from '../domain/steps';
import type { SessionMode, WorkoutId } from '../domain/types';
import { useBeeps } from '../feedback/useBeeps';
import { colors, space } from '../theme/colors';

const RIR_OPTIONS = [0, 1, 2, 3, 4];

export default function PlayerScreen() {
  useKeepAwake(); // screen stays on during the workout only; released when you leave
  const db = useSQLiteContext();
  const beeps = useBeeps();
  const params = useLocalSearchParams<{
    sessionId: string;
    workoutId: WorkoutId;
    mode: SessionMode;
  }>();
  const sessionId = Number(params.sessionId);
  const workout = workouts[params.workoutId];

  const steps = useMemo(
    () => buildSteps(buildSession(workout, params.mode)),
    [workout, params.mode],
  );
  const [index, setIndex] = useState(0);
  const step: Step | undefined = steps[index];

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
    if (step.kind === 'set') {
      lastSetFor(db, step.item.exerciseId).then((last) => {
        setWeight(last?.weight_kg ?? 0);
        setReps(last?.reps ?? 10);
        setRir(2);
      });
    } else {
      setEndsAt(Date.now() + step.seconds * 1000);
      setTimerStep(index);
    }
  }, [index, step, db]);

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
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      finish();
    } else {
      setIndex(index + 1);
    }
  }

  async function onLogSet() {
    if (!step || step.kind !== 'set') return;
    await logSet(db, {
      sessionId,
      exerciseId: step.item.exerciseId,
      setNumber: step.setNumber,
      weightKg: weight,
      reps,
      rir,
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    next();
  }

  function onTick(s: number) {
    if (s >= 1 && s <= 3) beeps.tick();
  }

  function onTimerDone() {
    beeps.go();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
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

  const done = index;
  const progress = done / steps.length;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.top}>
        <Pressable onPress={confirmQuit} hitSlop={12}>
          <Text style={styles.topLink}>End</Text>
        </Pressable>
        <Text style={styles.topTitle}>{workout.name}</Text>
        <Pressable onPress={next} hitSlop={12}>
          <Text style={styles.topLink}>Skip</Text>
        </Pressable>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      <View style={styles.body}>
        <StepHeader step={step} />

        {isTimed ? (
          <View style={styles.timerBlock}>
            {timerStep === index && (
              <Countdown
                key={index}
                endsAt={endsAt}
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
          <View style={styles.logBlock}>
            <View style={styles.steppers}>
              <Stepper
                label="Weight"
                unit="kg"
                value={weight}
                step={1}
                max={20}
                onChange={setWeight}
              />
              <Stepper label="Reps" value={reps} step={1} max={50} onChange={setReps} />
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
          </View>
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
function StepHeader({ step }: { step: Step }) {
  switch (step.kind) {
    case 'warmup':
      return (
        <Header
          kicker="Warm-up"
          title="Get warm"
          sub="Arm circles, hip hinges, bodyweight squats, light first set."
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
      return <Header kicker={step.item.target} title={ex.name} sub={ex.cue} />;
    }
    case 'set': {
      const ex = exercises[step.item.exerciseId];
      return (
        <Header
          kicker={`Set ${step.setNumber} of ${step.totalSets} · ${step.item.target}`}
          title={ex.name}
          sub={ex.cue}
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
  topTitle: { color: colors.textSecondary, fontSize: 14, fontWeight: '600' },
  topLink: { color: colors.accent, fontSize: 15, fontWeight: '600' },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.surfaceHigh,
    marginTop: space.sm,
    overflow: 'hidden',
  },
  progressFill: { height: 4, backgroundColor: colors.accent },
  body: { flex: 1, justifyContent: 'center', gap: space.xl },
  header: { gap: space.sm, alignItems: 'center' },
  kicker: { color: colors.accent, fontSize: 14, fontWeight: '700' },
  title: { color: colors.textPrimary, fontSize: 30, fontWeight: '800', textAlign: 'center' },
  sub: { color: colors.textSecondary, fontSize: 16, textAlign: 'center' },
  timerBlock: { gap: space.md },
  timerButtons: { flexDirection: 'row', justifyContent: 'center', gap: space.sm },
  secondary: {
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  secondaryText: { color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
  logBlock: { gap: space.md, alignItems: 'center' },
  steppers: { flexDirection: 'row', alignSelf: 'stretch' },
  rirLabel: { color: colors.textSecondary, fontSize: 13 },
  rirRow: { flexDirection: 'row', gap: space.sm },
  rirChip: {
    width: 48,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rirChipActive: { backgroundColor: colors.violet, borderColor: colors.violet },
  rirText: { color: colors.textSecondary, fontSize: 16, fontWeight: '700' },
  rirTextActive: { color: colors.textPrimary },
  primary: {
    backgroundColor: colors.accent,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
  },
  primaryText: { color: colors.onAccent, fontSize: 18, fontWeight: '800' },
  primaryGhost: {
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.outline,
  },
  primaryGhostText: { color: colors.textPrimary, fontSize: 18, fontWeight: '700' },
});
