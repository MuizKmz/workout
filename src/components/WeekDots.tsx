import { StyleSheet, Text, View } from 'react-native';
import { weekPlan } from '../data/workouts';
import { toDateKey } from '../domain/dates';
import { colors } from '../theme/colors';

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

type Props = {
  days: Date[];
  doneDates: Set<string>;
  todayKey: string;
};

/** 7 dots for this week: done = cyan, rugby/rest = violet, planned = outline. */
export function WeekDots({ days, doneDates, todayKey }: Props) {
  return (
    <View style={styles.row}>
      {days.map((d, i) => {
        const key = toDateKey(d);
        const plan = weekPlan[d.getDay()];
        const done = doneDates.has(key);
        const offDay = plan.kind !== 'workout';
        return (
          <View key={key} style={styles.cell}>
            <View
              style={[
                styles.dot,
                done && { backgroundColor: colors.accent, borderColor: colors.accent },
                !done && offDay && { borderColor: colors.violet },
              ]}
            />
            <Text style={[styles.letter, key === todayKey && styles.today]}>{LETTERS[i]}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  cell: { alignItems: 'center', gap: 6 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: colors.outline },
  letter: { color: colors.textSecondary, fontSize: 12 },
  today: { color: colors.textPrimary, fontWeight: '700' },
});
