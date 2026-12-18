import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { colors, display } from '../theme/colors';

type Props = {
  /** Timestamp (ms) when the countdown hits zero. */
  endsAt: number;
  /** True while paused; the parent moves endsAt on resume. */
  paused?: boolean;
  onTick?: (secondsLeft: number) => void;
  onDone: () => void;
  /** Full length of this timer; when given, a progress ring is drawn around the time. */
  totalSeconds?: number;
  /** Ring colour (the ring's end colour fades to violet). */
  color?: string;
};

/**
 * Only this component re-renders each second, not the whole screen.
 * It counts against a deadline, so it stays correct after the phone sleeps.
 */
export function Countdown({
  endsAt,
  paused,
  onTick,
  onDone,
  totalSeconds,
  color = colors.accent,
}: Props) {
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
  const time = <Text style={styles.time}>{`${m}:${s}`}</Text>;
  if (!totalSeconds) return time;

  const r = 120;
  const c = 2 * Math.PI * r;
  const frac = Math.min(1, secondsLeft / totalSeconds);
  return (
    <View style={styles.ringWrap}>
      <Svg width={RING} height={RING} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={color} />
            <Stop offset="1" stopColor={colors.violet} />
          </LinearGradient>
        </Defs>
        <Circle
          cx={RING / 2}
          cy={RING / 2}
          r={r}
          stroke={colors.glassBorder}
          strokeWidth={14}
          fill="none"
        />
        <Circle
          cx={RING / 2}
          cy={RING / 2}
          r={r}
          stroke="url(#ring)"
          strokeWidth={14}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${c * frac} ${c}`}
          transform={`rotate(-90 ${RING / 2} ${RING / 2})`}
        />
      </Svg>
      {time}
    </View>
  );
}

const RING = 270;

const styles = StyleSheet.create({
  ringWrap: {
    width: RING,
    height: RING,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  time: {
    color: colors.textPrimary,
    fontSize: 72,
    ...display,
    fontVariant: ['tabular-nums'], // fixed-width digits so the timer doesn't wobble
    textAlign: 'center',
  },
});
