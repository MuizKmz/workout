/** Top of a rep range like "8–12" or "10–15 each". Null for "max" or timed targets. */
export function topOfRange(target: string): number | null {
  const m = target.match(/(\d+)\s*[–-]\s*(\d+)/);
  return m ? Number(m[2]) : null;
}

export type LoggedSet = { weightKg: number | null; reps: number | null; rir: number | null };

/**
 * Double progression, first rung of the ladder:
 * every set at the top of the range, and not at 0 reps in reserve → add weight.
 */
export function nextTimeHint(target: string, sets: LoggedSet[]): string | null {
  const top = topOfRange(target);
  if (top === null || sets.length === 0) return null;
  const allTop = sets.every((s) => (s.reps ?? 0) >= top);
  const anyFailure = sets.some((s) => s.rir === 0);
  const weight = Math.max(...sets.map((s) => s.weightKg ?? 0));
  if (allTop && !anyFailure) {
    return weight > 0 ? `Try ${Math.min(weight + 2, 20)} kg next time` : 'Add reps or weight next time';
  }
  if (allTop && anyFailure) return 'Top reps, but at your limit. Repeat this weight.';
  return 'Same weight. Aim for one more rep.';
}
