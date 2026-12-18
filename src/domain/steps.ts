import type { SessionPlan } from './sessionMode';
import type { ExerciseId, Prescription } from './types';

/** One screen of the workout player. */
export type Step =
  | { kind: 'warmup'; seconds: number }
  | { kind: 'set'; item: Prescription; setNumber: number; totalSets: number }
  | { kind: 'timed'; item: Prescription; seconds: number }
  | { kind: 'rest'; seconds: number; next: { exerciseId: ExerciseId; setNumber: number } }
  | { kind: 'cooldown'; seconds: number };

/** Flattens a session into the exact order the player walks through. */
export function buildSteps(plan: SessionPlan): Step[] {
  const steps: Step[] = [];
  if (plan.warmupMin > 0) steps.push({ kind: 'warmup', seconds: plan.warmupMin * 60 });

  const work: Step[] = [];
  for (const item of plan.items) {
    for (let n = 1; n <= item.sets; n++) {
      work.push(
        item.workSec
          ? { kind: 'timed', item, seconds: item.workSec }
          : { kind: 'set', item, setNumber: n, totalSets: item.sets },
      );
    }
  }

  // Put a rest after every piece of work except the last one.
  work.forEach((step, i) => {
    steps.push(step);
    const next = work[i + 1];
    if (!next || (step.kind !== 'set' && step.kind !== 'timed')) return;
    const restSec = step.item.restSec;
    if (restSec > 0 && (next.kind === 'set' || next.kind === 'timed')) {
      steps.push({
        kind: 'rest',
        seconds: restSec,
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
