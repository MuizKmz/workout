import { setsForWeek } from './block';
import type { Prescription, SessionMode, Workout } from './types';

export const modeLabels: Record<SessionMode, { label: string; minutes: number }> = {
  full: { label: 'Full', minutes: 50 },
  short: { label: 'Short', minutes: 20 },
  express: { label: 'Express', minutes: 10 },
};

export type SessionPlan = {
  warmupMin: number;
  cooldownMin: number;
  items: Prescription[];
};

const isMain = (p: Prescription) => p.mainPriority !== undefined;
const byPriority = (a: Prescription, b: Prescription) =>
  (a.mainPriority ?? 99) - (b.mainPriority ?? 99);

/**
 * Turns a Full workout into the chosen length, for this week of the block.
 * Rule from the plan: accessories go first, main lifts are never cut,
 * and the warm-up shrinks but never hits zero.
 */
export function buildSession(
  workout: Workout,
  mode: SessionMode,
  opts: { week?: number; lowEnergy?: boolean } = {},
): SessionPlan {
  const plan = trim(workout, mode);
  // Block week sets the volume; a low-energy check-in drops one more set (never below 1).
  const items = plan.items.map((p) => {
    if (p.workSec) return p; // mobility holds don't change
    let sets = setsForWeek(p.sets, opts.week ?? 3);
    if (opts.lowEnergy) sets = Math.max(1, sets - 1);
    return { ...p, sets };
  });
  return { ...plan, items };
}

function trim(workout: Workout, mode: SessionMode): SessionPlan {
  if (mode === 'full') {
    return { warmupMin: workout.warmupMin, cooldownMin: workout.cooldownMin, items: workout.items };
  }

  const mains = workout.items.filter(isMain).sort(byPriority);
  const hasWarmup = workout.warmupMin > 0;

  if (mode === 'short') {
    return {
      warmupMin: hasWarmup ? 3 : 0,
      cooldownMin: hasWarmup ? 1 : 0,
      items: mains,
    };
  }

  // Express: the two most important main lifts, back-to-back.
  return {
    warmupMin: hasWarmup ? 1 : 0,
    cooldownMin: 0,
    items: mains.slice(0, workout.id === 'mobility' ? 3 : 2),
  };
}
