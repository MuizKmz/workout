import { StyleSheet, Text, View } from 'react-native';
import type { DayInfo } from '../domain/schedule';
import { colors } from '../theme/colors';

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** 7 dots: done = cyan, missed = warm outline, rugby/rest = violet, planned = grey outline. */
export function WeekDots({ week, todayKey }: { week: DayInfo[]; todayKey: string }) {
  return (
    <View style={styles.row}>
      {week.map((d, i) => (
        <View key={d.date} style={styles.cell}>
          <View style={[styles.dot, dotStyle[d.status]]} />
          <Text style={[styles.letter, d.date === todayKey && styles.today]}>{LETTERS[i]}</Text>
        </View>
      ))}
    </View>
  );
}

const dotStyle = StyleSheet.create({
  done: { backgroundColor: colors.accent, borderColor: colors.accent },
  missed: { borderColor: colors.warning },
  planned: { borderColor: colors.outline },
  rugby: { borderColor: colors.violet },
  rest: { borderColor: colors.violet },
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  cell: { alignItems: 'center', gap: 6 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  letter: { color: colors.textSecondary, fontSize: 12 },
  today: { color: colors.textPrimary, fontWeight: '700' },
});
