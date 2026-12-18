import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { loadSettings, saveSetting, type Settings } from '../db/settings';
import { toDateKey, weekDates } from '../domain/dates';

type Ctx = {
  settings: Settings;
  update: <K extends keyof Settings>(key: K, value: Settings[K]) => Promise<void>;
  reload: () => Promise<void>;
};

const SettingsContext = createContext<Ctx | null>(null);

/** Loads settings once and shares them with every screen. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [settings, setSettings] = useState<Settings | null>(null);

  const reload = useCallback(async () => {
    const thisMonday = toDateKey(weekDates(new Date())[0]);
    const s = await loadSettings(db, thisMonday);
    await saveSetting(db, 'blockStart', s.blockStart); // pin the first block's start
    setSettings(s);
  }, [db]);

  useEffect(() => {
    reload();
  }, [reload]);

  const update = useCallback(
    async <K extends keyof Settings>(key: K, value: Settings[K]) => {
      await saveSetting(db, key, value);
      setSettings((prev) => (prev ? { ...prev, [key]: value } : prev));
    },
    [db],
  );

  if (!settings) return null; // first launch only takes a few ms
  return (
    <SettingsContext.Provider value={{ settings, update, reload }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): Ctx {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be inside SettingsProvider');
  return ctx;
}
