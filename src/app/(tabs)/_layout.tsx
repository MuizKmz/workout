import { router, Slot, usePathname } from 'expo-router';
import { CalendarDays, Dumbbell, House, Settings, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';

const TABS: readonly {
  href: '/' | '/calendar' | '/exercises' | '/settings';
  label: string;
  Icon: LucideIcon;
}[] = [
  { href: '/', label: 'Today', Icon: House },
  { href: '/calendar', label: 'Calendar', Icon: CalendarDays },
  { href: '/exercises', label: 'Exercises', Icon: Dumbbell },
  { href: '/settings', label: 'Settings', Icon: Settings },
];

/**
 * Floating glass pill bar. The active tab expands into a cyan pill with its label;
 * the others stay icon-only. Nothing animates, so the bar costs nothing while idle.
 */
export default function TabsLayout() {
  const path = usePathname();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <View style={styles.body}>
        <Slot />
      </View>
      <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.bar}>
          {TABS.map(({ href, label, Icon }) => {
            const active = path === href;
            return (
              <Pressable
                key={href}
                style={[styles.tab, active && styles.tabActive]}
                onPress={() => !active && router.replace(href)}
                accessibilityRole="tab"
                accessibilityLabel={label}
                accessibilityState={{ selected: active }}
                hitSlop={4}
                android_ripple={
                  active ? undefined : { color: colors.glassBorder, borderless: true, radius: 28 }
                }
              >
                <Icon
                  size={22}
                  strokeWidth={active ? 2.4 : 2}
                  color={active ? colors.onAccent : colors.textSecondary}
                />
                {active && <Text style={styles.label}>{label}</Text>}
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1 },
  dock: { paddingHorizontal: 16, paddingTop: 8, backgroundColor: colors.background },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 64,
    padding: 6,
    gap: 4,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glassFill,
  },
  tab: {
    flex: 1,
    height: 52,
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  tabActive: {
    flex: 1.9,
    backgroundColor: colors.accent,
    // Soft cyan glow; elevation shadows on Android are cheap and static.
    shadowColor: colors.accent,
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  label: { color: colors.onAccent, fontSize: 14, fontWeight: '700' },
});
