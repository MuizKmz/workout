import type { SessionPlan } from './sessionMode';
import type { ExerciseId, Prescription } from './types';

/** One screen of the workout player. */
export type Step =
  | { kind: 'warmup'; seconds: number }
  | { kind: 'set'; item: Prescription; setNumber: number; totalSets: number; superset?: boolean }
  | { kind: 'timed'; item: Prescription; seconds: number }
  | { kind: 'rest'; seconds: number; next: { exerciseId: ExerciseId; setNumber: number } }
  | { kind: 'cooldown'; seconds: number };

type Work = Extract<Step, { kind: 'set' | 'timed' }>;

/**
 * Flattens a session into the exact order the player walks through.
 * With `superset`, lifts go in pairs (A1, A2, rest, A1, A2…): that's how
 * Short and Express fit the main lifts into 20 or 10 minutes.
 */
export function buildSteps(plan: SessionPlan, opts: { superset?: boolean } = {}): Step[] {
  const steps: Step[] = [];
  if (plan.warmupMin > 0) steps.push({ kind: 'warmup', seconds: plan.warmupMin * 60 });

  const groups: Prescription[][] = [];
  for (const item of plan.items) {
    const last = groups[groups.length - 1];
    const pairable = opts.superset && !item.workSec;
    if (pairable && last && last.length === 1 && !last[0].workSec) last.push(item);
    else groups.push([item]);
  }

  // Work in order, each with the rest that follows it.
  const work: { step: Work; restAfter: number }[] = [];
  for (const group of groups) {
    const rounds = Math.max(...group.map((p) => p.sets));
    const isPair = group.length > 1;
    for (let n = 1; n <= rounds; n++) {
      const inRound = group.filter((p) => p.sets >= n);
      inRound.forEach((item, i) => {
        const lastOfRound = i === inRound.length - 1;
        work.push({
          step: item.workSec
            ? { kind: 'timed', item, seconds: item.workSec }
            : { kind: 'set', item, setNumber: n, totalSets: item.sets, superset: isPair },
          restAfter: lastOfRound ? Math.max(...inRound.map((p) => p.restSec)) : 0,
        });
      });
    }
  }

  work.forEach(({ step, restAfter }, i) => {
    steps.push(step);
    const next = work[i + 1]?.step;
    if (next && restAfter > 0) {
      steps.push({
        kind: 'rest',
        seconds: restAfter,
        next: {
          exerciseId: next.item.exerciseId,
          setNumber: next.kind === 'set' ? next.setNumber : 1,
        },
      });
    }
  });

  if (plan.cooldownMin > 0) steps.push({ kind: 'cooldown', seconds: plan.cooldownMin * 60 });
  return steps;
}
