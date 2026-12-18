import { parseKey } from './dates';

/**
 * Training runs in 5-week blocks: weeks 1–4 build, week 5 is an automatic deload.
 * Everything is worked out from the Monday the first block started, so nothing
 * needs a background job to "roll over" a new block.
 */
export type BlockPosition = { block: number; week: number; deload: boolean };

const DAY = 24 * 60 * 60 * 1000;

export function blockPosition(
  blockStart: string,
  firstBlockNumber: number,
  today: Date,
): BlockPosition {
  const start = parseKey(blockStart);
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.max(0, Math.round((t.getTime() - start.getTime()) / DAY));
  const weeks = Math.floor(days / 7);
  const week = (weeks % 5) + 1;
  return { block: firstBlockNumber + Math.floor(weeks / 5), week, deload: week === 5 };
}

/** Sets per exercise for this week of the block. */
export function setsForWeek(templateSets: number, week: number): number {
  if (week <= 2 || week === 5) return Math.min(templateSets, 2); // ease in, and deload
  return templateSets;
}

/** Target effort (reps in reserve) for each week. */
export function rirTarget(week: number): string {
  return [
    '3 in the tank',
    '2–3 in the tank',
    '2 in the tank',
    '1–2 in the tank',
    'Easy, ~60% weight',
  ][week - 1];
}
