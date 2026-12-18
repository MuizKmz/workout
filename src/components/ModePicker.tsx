import { Pressable, StyleSheet, Text, View } from 'react-native';
import { modeLabels } from '../domain/sessionMode';
import type { SessionMode } from '../domain/types';
import { colors } from '../theme/colors';

const MODES: SessionMode[] = ['full', 'short', 'express'];

type Props = { value: SessionMode; onChange: (m: SessionMode) => void };

/** Full / Short / Express selector. A controlled component: the parent owns the state. */
export function ModePicker({ value, onChange }: Props) {
  return (
    <View style={styles.row}>
      {MODES.map((m) => {
        const active = m === value;
        return (
          <Pressable
            key={m}
            onPress={() => onChange(m)}
            style={[styles.chip, active && styles.chipActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
          >
            <Text style={[styles.label, active && styles.labelActive]}>
              {modeLabels[m].label} · {modeLabels[m].minutes}m
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
  },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  label: { color: colors.textSecondary, fontSize: 14, fontWeight: '600' },
  labelActive: { color: colors.onAccent },
});
