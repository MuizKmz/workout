import type { SQLiteDatabase } from 'expo-sqlite';

// SQLite keeps a number called user_version inside the database file.
// Each migration bumps it by one, so on every launch we only run the
// steps this phone hasn't seen yet. Never edit an old step; add a new one.
const migrations: string[] = [
  // v1: one row per workout session, one row per logged set.
  `
  CREATE TABLE sessions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    date        TEXT    NOT NULL,           -- local day, YYYY-MM-DD
    workout_id  TEXT    NOT NULL,
    mode        TEXT    NOT NULL,           -- full | short | express
    started_at  INTEGER NOT NULL,           -- unix ms
    finished_at INTEGER                     -- null while in progress
  );
  CREATE INDEX idx_sessions_date ON sessions(date);

  CREATE TABLE set_logs (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id  INTEGER NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    exercise_id TEXT    NOT NULL,
    set_number  INTEGER NOT NULL,
    weight_kg   REAL,
    reps        INTEGER,
    rir         INTEGER,                    -- reps in reserve, 0–4
    logged_at   INTEGER NOT NULL
  );
  CREATE INDEX idx_set_logs_exercise ON set_logs(exercise_id, logged_at);
  `,
  // v2: settings (key/value), per-exercise progress (ladder + next target), daily check-in.
  `
  CREATE TABLE settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  CREATE TABLE exercise_progress (
    exercise_id TEXT PRIMARY KEY,
    rung        INTEGER NOT NULL DEFAULT 0,  -- index into the progression ladder
    next_weight REAL,                        -- target for next time
    note        TEXT,                        -- coaching note for next time
    updated_by  INTEGER NOT NULL DEFAULT 0   -- session id that last changed it
  );
  ALTER TABLE sessions ADD COLUMN energy INTEGER;
  ALTER TABLE sessions ADD COLUMN slept_well INTEGER;
  `,
];

export async function migrate(db: SQLiteDatabase): Promise<void> {
  // WAL makes writes cheaper; foreign_keys enables ON DELETE CASCADE.
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;

  while (version < migrations.length) {
    const sql = migrations[version];
    await db.withTransactionAsync(async () => {
      await db.execAsync(sql);
    });
    version += 1;
    // PRAGMA can't take bound parameters, so the number is inlined.
    await db.execAsync(`PRAGMA user_version = ${version}`);
  }
}
