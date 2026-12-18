import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { colors, display } from '../theme/colors';

type Props = {
  /** Timestamp (ms) when the countdown hits zero. */
  endsAt: number;
  /** True while paused; the parent moves endsAt on resume. */
  paused?: boolean;
  onTick?: (secondsLeft: number) => void;
  onDone: () => void;
};

/**
 * Only this component re-renders each second, not the whole screen.
 * It counts against a deadline, so it stays correct after the phone sleeps.
 */
export function Countdown({ endsAt, paused, onTick, onDone }: Props) {
  const left = () => Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
  const [secondsLeft, setSecondsLeft] = useState(left);
  const lastShown = useRef(secondsLeft);
  // Keep the latest callbacks without restarting the interval.
  const cbs = useRef({ onTick, onDone });
  cbs.current = { onTick, onDone };

  useEffect(() => {
    if (paused) return;
    lastShown.current = left();
    setSecondsLeft(lastShown.current);
    const id = setInterval(() => {
      const s = left();
      if (s === lastShown.current) return;
      lastShown.current = s;
      setSecondsLeft(s);
      cbs.current.onTick?.(s);
      if (s === 0) {
        clearInterval(id);
        cbs.current.onDone();
      }
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endsAt, paused]);

  const m = Math.floor(secondsLeft / 60);
  const s = String(secondsLeft % 60).padStart(2, '0');
  return <Text style={styles.time}>{`${m}:${s}`}</Text>;
}

const styles = StyleSheet.create({
  time: {
    color: colors.textPrimary,
    fontSize: 88,
    ...display,
    fontVariant: ['tabular-nums'], // fixed-width digits so the timer doesn't wobble
    textAlign: 'center',
  },
});
