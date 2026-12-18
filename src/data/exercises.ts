import type { Exercise, ExerciseId } from '../domain/types';

// Every exercise the app knows. Workouts refer to these by id,
// so a cue only needs fixing in one place.
const list: Exercise[] = [
  // Upper A
  { id: 'flatDbPress', name: 'Flat DB press', cue: 'Shoulder blades pinned. Elbows ~45°.' },
  { id: 'oneArmRow', name: 'One-arm row', cue: 'Pull elbow to hip. Flat back.' },
  { id: 'seatedShoulderPress', name: 'Seated shoulder press', cue: 'Ribs down. Press straight up.' },
  { id: 'rearDeltFly', name: 'Rear-delt fly', cue: 'Light weight. Lead with elbows.' },
  { id: 'deadBug', name: 'Dead bug', cue: 'Low back stays on the floor.' },
  // Lower A
  { id: 'gobletSquat', name: 'Goblet squat', cue: 'Chest up. Knees track over toes.' },
  { id: 'rdl', name: 'Romanian deadlift', cue: 'Hips back. Bar stays close.' },
  { id: 'stepUp', name: 'Step-ups', cue: 'Drive through the front heel.' },
  { id: 'farmersCarry', name: "Farmer's carry", cue: 'Tall posture. Short quick steps.' },
  // Upper B
  { id: 'inclineDbPress', name: 'Incline DB press', cue: 'Low incline. Control the way down.' },
  { id: 'chestSupportedRow', name: 'Chest-supported row', cue: 'Chest stays on the pad. Squeeze.' },
  { id: 'pushUp', name: 'Push-ups', cue: 'Body in one line. Full range.' },
  { id: 'lateralRaise', name: 'Lateral raise', cue: 'Raise to shoulder height. No swing.' },
  { id: 'sidePlank', name: 'Side plank', cue: 'Hips high. Breathe.' },
  // Lower B
  { id: 'bulgarianSplitSquat', name: 'Bulgarian split squat', cue: 'Torso slightly forward. Slow down.' },
  { id: 'hipThrust', name: 'Hip thrust', cue: 'Chin tucked. Squeeze at the top.' },
  { id: 'singleLegRdl', name: 'Single-leg RDL', cue: 'Square hips. Reach long.' },
  { id: 'calfRaise', name: 'Calf raises', cue: 'Full stretch. Pause at the top.' },
  // Mobility
  { id: 'catCow', name: 'Cat-cow', cue: 'Move one vertebra at a time.' },
  { id: 'worldsGreatest', name: "World's greatest stretch", cue: 'Elbow to instep, then rotate.' },
  { id: 'hip9090', name: '90/90 hip switches', cue: 'Stay tall. Slow switches.' },
  { id: 'couchStretch', name: 'Couch stretch', cue: 'Squeeze the glute. Ribs down.' },
  { id: 'hamstringStretch', name: 'Hamstring stretch', cue: 'Hinge at the hips. Soft knee.' },
  { id: 'openBook', name: 'Open-book rotation', cue: 'Follow your hand with your eyes.' },
  { id: 'calfStretch', name: 'Calf stretch', cue: 'Heel down. Lean in.' },
  { id: 'deepSquatHold', name: 'Deep squat hold', cue: 'Heels down. Relax into it.' },
];

export const exercises: Record<ExerciseId, Exercise> = Object.fromEntries(
  list.map((e) => [e.id, e]),
);
