import type { SQLiteDatabase } from 'expo-sqlite';

const TABLES = ['sessions', 'set_logs', 'settings', 'exercise_progress'] as const;
type Table = (typeof TABLES)[number];
type Row = Record<string, string | number | null>;

export type Backup = {
  app: 'workout';
  version: 1;
  exportedAt: string;
  tables: Record<Table, Row[]>;
};

/** Every table as plain JSON. */
export async function exportData(db: SQLiteDatabase): Promise<Backup> {
  const tables = {} as Record<Table, Row[]>;
  for (const t of TABLES) tables[t] = await db.getAllAsync<Row>(`SELECT * FROM ${t}`);
  return { app: 'workout', version: 1, exportedAt: new Date().toISOString(), tables };
}

/** Checks the shape before touching the database, so a wrong file can't wipe anything. */
export function parseBackup(text: string): Backup {
  const data = JSON.parse(text) as Partial<Backup>;
  if (data.app !== 'workout' || data.version !== 1 || !data.tables) {
    throw new Error('This file is not a Workout backup.');
  }
  for (const t of TABLES) {
    if (!Array.isArray(data.tables[t])) throw new Error(`Backup is missing ${t}.`);
  }
  return data as Backup;
}

/** Replaces everything with the backup, all-or-nothing in one transaction. */
export async function importData(db: SQLiteDatabase, backup: Backup): Promise<void> {
  // Only copy columns this version of the app knows about.
  const columns: Record<string, string[]> = {};
  for (const t of TABLES) {
    const info = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${t})`);
    columns[t] = info.map((c) => c.name);
  }
  await db.withTransactionAsync(async () => {
    // Children first, so foreign keys stay happy.
    for (const t of ['set_logs', 'sessions', 'settings', 'exercise_progress'] as Table[]) {
      await db.runAsync(`DELETE FROM ${t}`);
    }
    for (const t of ['sessions', 'set_logs', 'settings', 'exercise_progress'] as Table[]) {
      for (const row of backup.tables[t]) {
        const cols = Object.keys(row).filter((c) => columns[t].includes(c));
        if (cols.length === 0) continue;
        await db.runAsync(
          `INSERT INTO ${t} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`,
          cols.map((c) => row[c]),
        );
      }
    }
  });
}
