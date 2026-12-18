import { File, Paths } from 'expo-file-system';
import { Glow } from '../../components/Glass';
import * as Sharing from 'expo-sharing';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { exportData, importData, parseBackup } from '../../db/backup';
import { blockPosition } from '../../domain/block';
import { toDateKey, weekDates } from '../../domain/dates';
import { cancelReminders, scheduleReminders } from '../../feedback/reminders';
import { useSettings } from '../../state/settings';
import { colors, space, display } from '../../theme/colors';

function shiftTime(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number);
  const total = (h * 60 + m + minutes + 24 * 60) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function to12h(time: string): string {
  const [h, m] = time.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const { settings, update, reload } = useSettings();
  const pos = blockPosition(settings.blockStart, settings.blockNumber, new Date());
  const [busy, setBusy] = useState(false);

  async function setReminder(on: boolean, time = settings.reminderTime) {
    if (on) {
      const ok = await scheduleReminders(time);
      if (!ok) {
        Alert.alert(
          'Notifications are off',
          'Allow notifications for Workout in Android settings.',
        );
        await update('reminderOn', false);
        return;
      }
    } else {
      await cancelReminders();
    }
    await update('reminderOn', on);
    await update('reminderTime', time);
  }

  function newBlock() {
    Alert.alert('Start a new block?', 'Week 1 starts this Monday. Your logs are kept.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Start',
        onPress: async () => {
          await update('blockStart', toDateKey(weekDates(new Date())[0]));
          await update('blockNumber', pos.block + 1);
        },
      },
    ]);
  }

  async function onExport() {
    setBusy(true);
    try {
      const data = await exportData(db);
      const file = new File(Paths.cache, `workout-backup-${toDateKey(new Date())}.json`);
      file.create({ overwrite: true });
      await file.write(JSON.stringify(data));
      await Sharing.shareAsync(file.uri, {
        mimeType: 'application/json',
        dialogTitle: 'Save backup',
      });
    } catch (e) {
      Alert.alert('Export failed', String(e));
    } finally {
      setBusy(false);
    }
  }

  async function onImport() {
    try {
      const picked = await File.pickFileAsync({ mimeTypes: ['application/json', '*/*'] });
      if (picked.canceled) return;
      const backup = parseBackup(await picked.result.text());
      const sessions = backup.tables.sessions.length;
      Alert.alert(
        'Replace all data?',
        `This backup has ${sessions} workouts from ${backup.exportedAt.slice(0, 10)}. Everything on this phone will be replaced.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Replace',
            style: 'destructive',
            onPress: async () => {
              await importData(db, backup);
              await reload();
              Alert.alert('Restored', `${sessions} workouts are back.`);
            },
          },
        ],
      );
    } catch (e) {
      Alert.alert('Import failed', e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Glow color={colors.peach} size={340} top={-120} left={150} opacity={0.3} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Settings</Text>

        <Text style={styles.section}>Training block</Text>
        <View style={styles.card}>
          <Text style={styles.big}>
            Block {pos.block} · Week {pos.week}
            {pos.deload ? ' (deload)' : ''}
          </Text>
          <Text style={styles.dim}>Weeks 1–4 build, week 5 is an automatic deload.</Text>
          <Pressable style={styles.outlineBtn} onPress={newBlock}>
            <Text style={styles.outlineText}>Start a new block</Text>
          </Pressable>
        </View>

        <Text style={styles.section}>During workouts</Text>
        <View style={styles.card}>
          <Row label="Beeps (3-2-1)">
            <Switch
              value={settings.beeps}
              onValueChange={(v) => update('beeps', v)}
              trackColor={{ true: colors.accent, false: colors.outline }}
            />
          </Row>
          <Row label="Vibration">
            <Switch
              value={settings.haptics}
              onValueChange={(v) => update('haptics', v)}
              trackColor={{ true: colors.accent, false: colors.outline }}
            />
          </Row>
        </View>

        <Text style={styles.section}>Reminder</Text>
        <View style={styles.card}>
          <Row label="Remind me on training days">
            <Switch
              value={settings.reminderOn}
              onValueChange={(v) => setReminder(v)}
              trackColor={{ true: colors.accent, false: colors.outline }}
            />
          </Row>
          <View style={styles.timeRow}>
            <Pressable
              style={styles.timeBtn}
              onPress={() =>
                setReminder(settings.reminderOn, shiftTime(settings.reminderTime, -15))
              }
            >
              <Text style={styles.timeBtnText}>−15</Text>
            </Pressable>
            <Text style={styles.time}>{to12h(settings.reminderTime)}</Text>
            <Pressable
              style={styles.timeBtn}
              onPress={() => setReminder(settings.reminderOn, shiftTime(settings.reminderTime, 15))}
            >
              <Text style={styles.timeBtnText}>+15</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.section}>Backup</Text>
        <View style={styles.card}>
          <Text style={styles.dim}>
            Everything stays on this phone. Save a backup file before changing phones or
            reinstalling.
          </Text>
          <Pressable style={styles.outlineBtn} onPress={onExport} disabled={busy}>
            <Text style={styles.outlineText}>{busy ? 'Exporting…' : 'Export backup'}</Text>
          </Pressable>
          <Pressable style={styles.outlineBtn} onPress={onImport}>
            <Text style={styles.outlineText}>Import backup</Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>Workout · offline · no account</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: space.md, gap: space.sm },
  title: { color: colors.textPrimary, fontSize: 38, ...display, marginBottom: space.sm },
  section: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '700',
    marginTop: space.md,
  },
  card: {
    backgroundColor: colors.glassFill,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: 24,
    padding: space.md,
    gap: space.sm,
  },
  big: { color: colors.textPrimary, fontSize: 20, fontWeight: '800' },
  dim: { color: colors.textSecondary, fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowLabel: { color: colors.textPrimary, fontSize: 15 },
  outlineBtn: {
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  outlineText: { color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.md },
  timeBtn: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: 12,
    backgroundColor: colors.surfaceHigh,
  },
  timeBtnText: { color: colors.textPrimary, fontSize: 15, fontWeight: '700' },
  time: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: '800',
    minWidth: 110,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  footer: { color: colors.textSecondary, fontSize: 12, textAlign: 'center', marginTop: space.lg },
});
