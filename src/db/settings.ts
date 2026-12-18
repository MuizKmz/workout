import type { SQLiteDatabase } from 'expo-sqlite';

/** All app settings with their defaults. Stored as text in the `settings` table. */
export type Settings = {
  /** Monday the current 5-week block started, YYYY-MM-DD. */
  blockStart: string;
  blockNumber: number;
  beeps: boolean;
  haptics: boolean;
  reminderOn: boolean;
  /** 24h "HH:MM" */
  reminderTime: string;
};

export const defaultSettings = (blockStart: string): Settings => ({
  blockStart,
  blockNumber: 1,
  beeps: true,
  haptics: true,
  reminderOn: false,
  reminderTime: '17:45',
});

export async function loadSettings(
  db: SQLiteDatabase,
  fallbackBlockStart: string,
): Promise<Settings> {
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    'SELECT key, value FROM settings',
  );
  const s = defaultSettings(fallbackBlockStart);
  const out: Record<string, unknown> = { ...s };
  for (const r of rows) {
    if (!(r.key in s)) continue;
    const def = (s as Record<string, unknown>)[r.key];
    out[r.key] =
      typeof def === 'boolean'
        ? r.value === '1'
        : typeof def === 'number'
          ? Number(r.value)
          : r.value;
  }
  return out as Settings;
}

export async function saveSetting<K extends keyof Settings>(
  db: SQLiteDatabase,
  key: K,
  value: Settings[K],
): Promise<void> {
  const text = typeof value === 'boolean' ? (value ? '1' : '0') : String(value);
  await db.runAsync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    key,
    text,
  );
}

export type Progress = { rung: number; nextWeight: number | null; note: string | null };

export async function getProgress(db: SQLiteDatabase, exerciseId: string): Promise<Progress> {
  const row = await db.getFirstAsync<{
    rung: number;
    next_weight: number | null;
    note: string | null;
  }>('SELECT rung, next_weight, note FROM exercise_progress WHERE exercise_id = ?', exerciseId);
  return { rung: row?.rung ?? 0, nextWeight: row?.next_weight ?? null, note: row?.note ?? null };
}

/**
 * Saves next time's target. Only the newest session may write, so reopening
 * an old summary can't climb the ladder twice.
 */
export async function saveProgress(
  db: SQLiteDatabase,
  exerciseId: string,
  p: Progress,
  sessionId: number,
): Promise<void> {
  await db.runAsync(
    `INSERT INTO exercise_progress (exercise_id, rung, next_weight, note, updated_by)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(exercise_id) DO UPDATE SET
       rung = excluded.rung, next_weight = excluded.next_weight,
       note = excluded.note, updated_by = excluded.updated_by
     WHERE exercise_progress.updated_by < excluded.updated_by`,
    exerciseId,
    p.rung,
    p.nextWeight,
    p.note,
    sessionId,
  );
}
