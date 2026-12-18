import type { Exercise } from './types';

/**
 * The difficulty ladder. Rung 0 is plain double progression (reps, then weight).
 * When weight can't go up (gear maxed or bodyweight), you climb to the next rung.
 */
export const LADDER = [
  'Reps, then weight',
  '3 s lowering',
  '2 s pause at the bottom',
  '1.5 reps',
  'Harder variation',
  'Shorter rest',
] as const;

export type SetResult = { weightKg: number | null; reps: number | null; rir: number | null };

export type Suggestion = {
  weightKg: number | null;
  rung: number;
  note: string;
};

function range(target: string): { low: number; high: number } | null {
  const m = target.match(/(\d+)\s*[–-]\s*(\d+)/);
  return m ? { low: Number(m[1]), high: Number(m[2]) } : null;
}

const WEIGHT_STEP = 2;

/**
 * What to do next time, from the last session (and the one before, for the stuck rule).
 * Rules from the plan:
 * - every set at the top of the range, and none at 0 reps in reserve → move up
 * - below the bottom of the range two sessions running → drop weight and rebuild
 * - otherwise → same weight, chase one more rep
 */
export function suggest(
  ex: Exercise,
  target: string,
  rung: number,
  last: SetResult[],
  before: SetResult[],
  deload: boolean,
): Suggestion {
  const lastW = last.length ? Math.max(...last.map((s) => s.weightKg ?? 0)) : null;

  if (deload) {
    const w = lastW !== null && !ex.bodyweight ? Math.round(lastW * 0.6) : lastW;
    return { weightKg: w, rung, note: 'Deload week. Light and smooth.' };
  }
  if (last.length === 0) {
    return { weightKg: null, rung, note: 'Find a weight that leaves 3 reps in the tank.' };
  }

  const r = range(target);
  if (!r) return { weightKg: lastW, rung, note: 'Beat last time with clean reps.' };

  const allTop = last.every((s) => (s.reps ?? 0) >= r.high);
  const atLimit = last.some((s) => s.rir === 0);
  const under = (sets: SetResult[]) => sets.length > 0 && sets.some((s) => (s.reps ?? 0) < r.low);

  if (allTop && atLimit) {
    return { weightKg: lastW, rung, note: 'Top reps, but at your limit. Repeat it.' };
  }
  if (allTop) {
    const canAddWeight =
      rung === 0 && !ex.bodyweight && lastW !== null && lastW + WEIGHT_STEP <= ex.maxKg;
    if (canAddWeight && lastW !== null) {
      return { weightKg: lastW + WEIGHT_STEP, rung, note: `Level up: ${lastW + WEIGHT_STEP} kg.` };
    }
    const next = Math.min(rung + 1, LADDER.length - 1);
    if (next === rung) return { weightKg: lastW, rung, note: 'Top of the ladder. Own it.' };
    return {
      weightKg: lastW,
      rung: next,
      note: `Level up: ${LADDER[next]}. Back to ${r.low} reps.`,
    };
  }
  if (under(last) && under(before)) {
    const w = lastW !== null && !ex.bodyweight ? Math.max(0, lastW - WEIGHT_STEP) : lastW;
    return { weightKg: w, rung, note: 'Lighter for now. Rebuild the reps.' };
  }
  return { weightKg: lastW, rung, note: 'Same weight. One more rep.' };
}
