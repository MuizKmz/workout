import * as Haptics from 'expo-haptics';
import { useSettings } from '../state/settings';
import { useBeeps } from './useBeeps';

/** Beeps and vibration, each respecting its switch in Settings. */
export function useFeedback() {
  const { settings } = useSettings();
  const beeps = useBeeps();
  return {
    tick: () => settings.beeps && beeps.tick(),
    go: () => settings.beeps && beeps.go(),
    light: () => settings.haptics && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
    medium: () => settings.haptics && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
    success: () =>
      settings.haptics && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  };
}
