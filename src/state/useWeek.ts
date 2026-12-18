import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { weekPlan } from '../data/workouts';
import { doneByDate } from '../db/history';
import { parseKey, toDateKey, weekDates } from '../domain/dates';
import { layoutWeek, type DayInfo } from '../domain/schedule';

/** The week containing `anchor`, with the missed-day queue applied. Refreshes on focus. */
export function useWeek(anchor: Date): DayInfo[] {
  const db = useSQLiteContext();
  const days = weekDates(anchor);
  const from = toDateKey(days[0]);
  const to = toDateKey(days[6]);
  const [week, setWeek] = useState<DayInfo[]>([]);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      doneByDate(db, from, to).then((done) => {
        if (!alive) return;
        const list = weekDates(parseKey(from)).map((d) => ({
          date: toDateKey(d),
          plan: weekPlan[d.getDay()],
        }));
        setWeek(layoutWeek(list, toDateKey(new Date()), done));
      });
      return () => {
        alive = false;
      };
    }, [db, from, to]),
  );
  return week;
}
