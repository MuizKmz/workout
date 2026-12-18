import type { DayPlan, WorkoutId } from './types';

export type DayStatus = 'done' | 'missed' | 'planned' | 'rugby' | 'rest';

export type DayInfo = {
  date: string;
  base: DayPlan;
  /** What to train that day after the queue moved things around. */
  workoutId: WorkoutId | null;
  status: DayStatus;
  /** True when a missed workout was moved onto this day. */
  moved: boolean;
};

const isLifting = (id: WorkoutId) => id !== 'mobility';

/**
 * Lays out one week (Monday first) with the missed-workout queue.
 *
 * Lifting workouts join a queue on their planned day and leave it when done.
 * A missed one stays at the front, so the next lifting day, Wednesday or Sunday
 * picks it up and the rest of the week shifts along. Rugby Thursday never gets
 * lifting. Whatever is still queued on Sunday night is dropped: Monday starts fresh.
 */
export function layoutWeek(
  days: { date: string; plan: DayPlan }[],
  todayKey: string,
  doneByDate: Map<string, WorkoutId[]>,
): DayInfo[] {
  const queue: WorkoutId[] = [];
  return days.map(({ date, plan }) => {
    if (plan.kind === 'workout' && isLifting(plan.workoutId)) queue.push(plan.workoutId);

    const done = doneByDate.get(date) ?? [];
    for (const id of done) {
      const i = queue.indexOf(id);
      if (i >= 0) queue.splice(i, 1);
    }
    if (done.length > 0) {
      return { date, base: plan, workoutId: done[0], status: 'done', moved: false };
    }
    if (plan.kind === 'rugby') {
      return { date, base: plan, workoutId: null, status: 'rugby', moved: false };
    }

    const isPast = date < todayKey;
    const baseId = plan.kind === 'workout' ? plan.workoutId : null;
    const workoutId = queue[0] ?? baseId;
    const moved = workoutId !== null && workoutId !== baseId;

    if (workoutId === null) {
      return { date, base: plan, workoutId: null, status: 'rest', moved: false };
    }
    if (isPast) {
      return { date, base: plan, workoutId, status: 'missed', moved };
    }
    // Today and future days: assume it gets done, so the queue moves on.
    if (queue[0] === workoutId) queue.shift();
    return { date, base: plan, workoutId, status: 'planned', moved };
  });
}
