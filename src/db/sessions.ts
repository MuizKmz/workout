import type { SQLiteDatabase } from 'expo-sqlite';
import type { SessionMode, WorkoutId } from '../domain/types';

// All SQL for sessions lives here, so screens never write SQL directly.

export type SessionRow = {
  id: number;
  date: string;
  workout_id: WorkoutId;
  mode: SessionMode;
  started_at: number;
  finished_at: number | null;
};

export async function startSession(
  db: SQLiteDatabase,
  date: string,
  workoutId: WorkoutId,
  mode: SessionMode,
): Promise<number> {
  // `?` placeholders keep values separate from the SQL text (no injection, no quoting bugs).
  const res = await db.runAsync(
    'INSERT INTO sessions (date, workout_id, mode, started_at) VALUES (?, ?, ?, ?)',
    date,
    workoutId,
    mode,
    Date.now(),
  );
  return res.lastInsertRowId;
}

export async function finishSession(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('UPDATE sessions SET finished_at = ? WHERE id = ?', Date.now(), id);
}

/** Finished sessions between two dates (inclusive), oldest first. */
export async function sessionsBetween(
  db: SQLiteDatabase,
  from: string,
  to: string,
): Promise<SessionRow[]> {
  return db.getAllAsync<SessionRow>(
    `SELECT * FROM sessions
     WHERE date BETWEEN ? AND ? AND finished_at IS NOT NULL
     ORDER BY date`,
    from,
    to,
  );
}

export async function logSet(
  db: SQLiteDatabase,
  log: {
    sessionId: number;
    exerciseId: string;
    setNumber: number;
    weightKg: number | null;
    reps: number | null;
    rir: number | null;
  },
): Promise<void> {
  await db.runAsync(
    `INSERT INTO set_logs (session_id, exercise_id, set_number, weight_kg, reps, rir, logged_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    log.sessionId,
    log.exerciseId,
    log.setNumber,
    log.weightKg,
    log.reps,
    log.rir,
    Date.now(),
  );
}

export type SetLogRow = {
  id: number;
  session_id: number;
  exercise_id: string;
  set_number: number;
  weight_kg: number | null;
  reps: number | null;
  rir: number | null;
  logged_at: number;
};

export async function getSession(db: SQLiteDatabase, id: number): Promise<SessionRow | null> {
  return db.getFirstAsync<SessionRow>('SELECT * FROM sessions WHERE id = ?', id);
}

export async function setsForSession(db: SQLiteDatabase, sessionId: number): Promise<SetLogRow[]> {
  return db.getAllAsync<SetLogRow>(
    'SELECT * FROM set_logs WHERE session_id = ? ORDER BY logged_at',
    sessionId,
  );
}

/** The most recent set ever logged for an exercise, to pre-fill weight and reps. */
export async function lastSetFor(db: SQLiteDatabase, exerciseId: string): Promise<SetLogRow | null> {
  return db.getFirstAsync<SetLogRow>(
    'SELECT * FROM set_logs WHERE exercise_id = ? ORDER BY logged_at DESC LIMIT 1',
    exerciseId,
  );
}

/** All sets of an exercise from the last finished session before this one. */
export async function previousSetsFor(
  db: SQLiteDatabase,
  exerciseId: string,
  beforeSessionId: number,
): Promise<SetLogRow[]> {
  return db.getAllAsync<SetLogRow>(
    `SELECT l.* FROM set_logs l
     WHERE l.exercise_id = ? AND l.session_id = (
       SELECT s.id FROM sessions s
       JOIN set_logs x ON x.session_id = s.id
       WHERE x.exercise_id = ? AND s.id < ? AND s.finished_at IS NOT NULL
       ORDER BY s.id DESC LIMIT 1
     )
     ORDER BY l.set_number`,
    exerciseId,
    exerciseId,
    beforeSessionId,
  );
}
