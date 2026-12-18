import type { DayPlan, Workout, WorkoutId } from '../domain/types';

// The Full version of each workout. Short and Express are derived
// from these by src/domain/sessionMode.ts, so there is one source of truth.
export const workouts: Record<WorkoutId, Workout> = {
  upperA: {
    id: 'upperA',
    name: 'Upper A',
    warmupMin: 5,
    cooldownMin: 3,
    items: [
      { exerciseId: 'flatDbPress', sets: 3, target: '8–12', restSec: 90, mainPriority: 1 },
      { exerciseId: 'oneArmRow', sets: 3, target: '8–12 each', restSec: 60, mainPriority: 2 },
      { exerciseId: 'seatedShoulderPress', sets: 3, target: '8–12', restSec: 90, mainPriority: 3 },
      { exerciseId: 'rearDeltFly', sets: 2, target: '12–15', restSec: 60 },
      { exerciseId: 'deadBug', sets: 2, target: '10 each side', restSec: 45 },
      { exerciseId: 'hammerCurl', sets: 2, target: '10–12', restSec: 45 },
      { exerciseId: 'overheadTricepsExt', sets: 2, target: '10–12', restSec: 45 },
    ],
  },
  lowerA: {
    id: 'lowerA',
    name: 'Lower A',
    warmupMin: 5,
    cooldownMin: 3,
    items: [
      { exerciseId: 'gobletSquat', sets: 3, target: '10–15', restSec: 90, mainPriority: 1 },
      { exerciseId: 'rdl', sets: 3, target: '8–12', restSec: 90, mainPriority: 2 },
      { exerciseId: 'stepUp', sets: 2, target: '10 each leg', restSec: 60 },
      { exerciseId: 'farmersCarry', sets: 3, target: '30–40 m', restSec: 60 },
    ],
  },
  upperB: {
    id: 'upperB',
    name: 'Upper B',
    warmupMin: 5,
    cooldownMin: 3,
    items: [
      { exerciseId: 'inclineDbPress', sets: 3, target: '8–12', restSec: 90, mainPriority: 1 },
      { exerciseId: 'chestSupportedRow', sets: 3, target: '10–12', restSec: 60, mainPriority: 2 },
      { exerciseId: 'pushUp', sets: 2, target: 'max, good form', restSec: 60 },
      { exerciseId: 'lateralRaise', sets: 2, target: '12–15', restSec: 60 },
      { exerciseId: 'sidePlank', sets: 2, target: '30 s each side', restSec: 45 },
      { exerciseId: 'inclineDbCurl', sets: 2, target: '10–12', restSec: 45 },
      { exerciseId: 'dbSkullCrusher', sets: 2, target: '10–12', restSec: 45 },
    ],
  },
  lowerB: {
    id: 'lowerB',
    name: 'Lower B',
    warmupMin: 5,
    cooldownMin: 3,
    items: [
      {
        exerciseId: 'bulgarianSplitSquat',
        sets: 3,
        target: '8–12 each leg',
        restSec: 90,
        mainPriority: 1,
      },
      { exerciseId: 'hipThrust', sets: 3, target: '10–15', restSec: 90, mainPriority: 2 },
      { exerciseId: 'singleLegRdl', sets: 2, target: '10 each leg', restSec: 60 },
      { exerciseId: 'calfRaise', sets: 2, target: '15–20', restSec: 45 },
    ],
  },
  // Mobility moves are ~1 min each. mainPriority picks which stay in shorter modes.
  mobility: {
    id: 'mobility',
    name: 'Mobility',
    warmupMin: 0,
    cooldownMin: 0,
    items: [
      { exerciseId: 'catCow', sets: 1, target: '60 s', restSec: 0, workSec: 60, mainPriority: 1 },
      {
        exerciseId: 'worldsGreatest',
        sets: 1,
        target: '60 s',
        restSec: 0,
        workSec: 60,
        mainPriority: 2,
      },
      { exerciseId: 'hip9090', sets: 1, target: '60 s', restSec: 0, workSec: 60, mainPriority: 3 },
      {
        exerciseId: 'couchStretch',
        sets: 1,
        target: '60 s each side',
        restSec: 0,
        workSec: 120,
        mainPriority: 4,
      },
      {
        exerciseId: 'hamstringStretch',
        sets: 1,
        target: '60 s each side',
        restSec: 0,
        workSec: 120,
        mainPriority: 5,
      },
      { exerciseId: 'openBook', sets: 1, target: '60 s each side', restSec: 0, workSec: 120 },
      { exerciseId: 'calfStretch', sets: 1, target: '60 s each side', restSec: 0, workSec: 120 },
      { exerciseId: 'deepSquatHold', sets: 1, target: '60 s', restSec: 0, workSec: 60 },
    ],
  },
};

/**
 * The default week. Index matches JavaScript's Date.getDay(): 0 = Sunday.
 * Thursday is touch rugby, so no legs the day before or on it.
 */
export const weekPlan: DayPlan[] = [
  { kind: 'rest' }, // Sun
  { kind: 'workout', workoutId: 'upperA' }, // Mon
  { kind: 'workout', workoutId: 'lowerA' }, // Tue
  { kind: 'workout', workoutId: 'mobility' }, // Wed
  { kind: 'rugby' }, // Thu
  { kind: 'workout', workoutId: 'upperB' }, // Fri
  { kind: 'workout', workoutId: 'lowerB' }, // Sat
];
