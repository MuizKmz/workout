import type { SQLiteDatabase } from 'expo-sqlite';
import type { WorkoutId } from '../domain/types';
import type { SetLogRow } from './sessions';

/** Finished sessions grouped by date, for the calendar and the queue. */
export async function doneByDate(
  db: SQLiteDatabase,
  from: string,
  to: string,
): Promise<Map<string, WorkoutId[]>> {
  const rows = await db.getAllAsync<{ date: string; workout_id: WorkoutId }>(
    `SELECT date, workout_id FROM sessions
     WHERE date BETWEEN ? AND ? AND finished_at IS NOT NULL
     ORDER BY started_at`,
    from,
    to,
  );
  const map = new Map<string, WorkoutId[]>();
  for (const r of rows) map.set(r.date, [...(map.get(r.date) ?? []), r.workout_id]);
  return map;
}

/**
 * Sets for an exercise from its last `count` finished sessions before `beforeSessionId`,
 * newest session first.
 */
export async function recentSessionsFor(
  db: SQLiteDatabase,
  exerciseId: string,
  beforeSessionId: number,
  count: number,
): Promise<SetLogRow[][]> {
  const ids = await db.getAllAsync<{ id: number }>(
    `SELECT DISTINCT s.id FROM sessions s
     JOIN set_logs l ON l.session_id = s.id
     WHERE l.exercise_id = ? AND s.id < ? AND s.finished_at IS NOT NULL
     ORDER BY s.id DESC LIMIT ?`,
    exerciseId,
    beforeSessionId,
    count,
  );
  const out: SetLogRow[][] = [];
  for (const { id } of ids) {
    out.push(
      await db.getAllAsync<SetLogRow>(
        'SELECT * FROM set_logs WHERE session_id = ? AND exercise_id = ? ORDER BY set_number',
        id,
        exerciseId,
      ),
    );
  }
  return out;
}

export type ExerciseHistoryPoint = { date: string; weightKg: number; reps: number; sets: number };

/** Best set per session for one exercise, oldest first. */
export async function exerciseHistory(
  db: SQLiteDatabase,
  exerciseId: string,
  limit = 12,
): Promise<ExerciseHistoryPoint[]> {
  const rows = await db.getAllAsync<{
    date: string;
    w: number | null;
    r: number | null;
    n: number;
  }>(
    `SELECT s.date AS date, MAX(l.weight_kg) AS w, MAX(l.reps) AS r, COUNT(*) AS n
     FROM set_logs l JOIN sessions s ON s.id = l.session_id
     WHERE l.exercise_id = ?
     GROUP BY s.id ORDER BY s.started_at DESC LIMIT ?`,
    exerciseId,
    limit,
  );
  return rows
    .reverse()
    .map((r) => ({ date: r.date, weightKg: r.w ?? 0, reps: r.r ?? 0, sets: r.n }));
}

/** Everything logged on one day, for the calendar's day sheet. */
export async function setsOnDate(
  db: SQLiteDatabase,
  date: string,
): Promise<{ workout_id: WorkoutId; mode: string; sets: SetLogRow[] }[]> {
  const sessions = await db.getAllAsync<{ id: number; workout_id: WorkoutId; mode: string }>(
    'SELECT id, workout_id, mode FROM sessions WHERE date = ? AND finished_at IS NOT NULL ORDER BY started_at',
    date,
  );
  const out = [];
  for (const s of sessions) {
    const sets = await db.getAllAsync<SetLogRow>(
      'SELECT * FROM set_logs WHERE session_id = ? ORDER BY logged_at',
      s.id,
    );
    out.push({ workout_id: s.workout_id, mode: s.mode, sets });
  }
  return out;
}
