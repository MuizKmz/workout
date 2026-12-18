import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { weekPlan, workouts } from '../data/workouts';

const CHANNEL = 'reminders';

/**
 * Schedules one weekly reminder per training day at the chosen time.
 * The OS fires them, so the app needs no background work at all.
 * Returns false if notification permission was refused.
 */
export async function scheduleReminders(time: string): Promise<boolean> {
  await Notifications.cancelAllScheduledNotificationsAsync();

  const perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) return false;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Workout reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const [hour, minute] = time.split(':').map(Number);
  for (let day = 0; day < 7; day++) {
    const plan = weekPlan[day];
    if (plan.kind !== 'workout') continue;
    const w = workouts[plan.workoutId];
    const body =
      plan.workoutId === 'mobility'
        ? '10 minutes of mobility. Easy win.'
        : 'Full 50 min if you can. 10 minutes still counts.';
    await Notifications.scheduleNotificationAsync({
      content: { title: `${w.name} today`, body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        channelId: CHANNEL,
        weekday: day + 1, // expo-notifications counts 1 = Sunday
        hour,
        minute,
      },
    });
  }
  return true;
}

export async function cancelReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
