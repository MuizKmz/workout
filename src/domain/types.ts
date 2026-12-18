// Shared types. This folder has no React Native imports,
// so the training logic can be tested on its own later.

export type ExerciseId = string;

export type Exercise = {
  id: ExerciseId;
  name: string;
  /** One short coaching cue, read mid-set. */
  cue: string;
  setup: string;
  mistake: string;
  /** Heaviest load possible with your gear: 20 kg per dumbbell, 40 kg as a barbell. */
  maxKg: number;
  /** No external weight: progress by reps and the ladder only. */
  bodyweight?: boolean;
};

/** One exercise inside a workout, with its prescription. */
export type Prescription = {
  exerciseId: ExerciseId;
  sets: number;
  /** e.g. "8–12", "10 each leg", "30 s each side" */
  target: string;
  restSec: number;
  /** Timed work (mobility holds): the app counts this down instead of asking for reps. */
  workSec?: number;
  /**
   * Main lifts are never cut. Lower numbers matter more:
   * Express keeps the two lowest, Short keeps every main lift.
   * Accessories have no priority and are the first to go.
   */
  mainPriority?: number;
};

export type WorkoutId = 'upperA' | 'lowerA' | 'upperB' | 'lowerB' | 'mobility';

export type Workout = {
  id: WorkoutId;
  name: string;
  warmupMin: number;
  cooldownMin: number;
  items: Prescription[];
};

export type SessionMode = 'full' | 'short' | 'express';

/** What a calendar day holds. */
export type DayPlan =
  | { kind: 'workout'; workoutId: WorkoutId }
  | { kind: 'rugby' }
  | { kind: 'rest' };
