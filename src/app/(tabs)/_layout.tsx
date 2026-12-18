import { router, Slot, usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';

const TABS = [
  { href: '/', label: 'Today' },
  { href: '/calendar', label: 'Calendar' },
  { href: '/exercises', label: 'Exercises' },
  { href: '/settings', label: 'Settings' },
] as const;

/** A light custom bottom bar: no extra navigation library, nothing animates. */
export default function TabsLayout() {
  const path = usePathname();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <View style={styles.body}>
        <Slot />
      </View>
      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        {TABS.map((t) => {
          const active = path === t.href;
          return (
            <Pressable
              key={t.href}
              style={styles.tab}
              onPress={() => !active && router.replace(t.href)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
            >
              <View style={[styles.pip, active && styles.pipActive]} />
              <Text style={[styles.label, active && styles.labelActive]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1 },
  bar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.outline,
    backgroundColor: colors.background,
    paddingTop: 8,
  },
  tab: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 4 },
  pip: { width: 18, height: 3, borderRadius: 2, backgroundColor: 'transparent' },
  pipActive: { backgroundColor: colors.accent },
  label: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  labelActive: { color: colors.textPrimary },
});
