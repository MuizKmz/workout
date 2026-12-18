import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, display, space } from '../theme/colors';

type Props = {
  label: string;
  value: number;
  step: number;
  min?: number;
  max?: number;
  unit?: string;
  onChange: (v: number) => void;
};

/** Big − value + control, easy to hit with sweaty hands. */
export function Stepper({ label, value, step, min = 0, max = 999, unit, onChange }: Props) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v * 10) / 10));
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <Pressable style={styles.btn} onPress={() => onChange(clamp(value - step))} hitSlop={8}>
          <Text style={styles.btnText}>−</Text>
        </Pressable>
        <Text style={styles.value}>
          {value}
          {unit ? <Text style={styles.unit}> {unit}</Text> : null}
        </Text>
        <Pressable style={styles.btn} onPress={() => onChange(clamp(value + step))} hitSlop={8}>
          <Text style={styles.btnText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: space.xs, alignItems: 'center' },
  label: { color: colors.textSecondary, fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  btn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.glassFill,
    borderWidth: 1,
    borderColor: colors.glassBorderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { color: colors.textPrimary, fontSize: 26, fontWeight: '600' },
  value: {
    color: colors.textPrimary,
    fontSize: 34,
    ...display,
    minWidth: 64,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  unit: { fontSize: 16, color: colors.textSecondary, fontWeight: '600' },
});
