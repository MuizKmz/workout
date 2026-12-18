import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { demos } from '../data/demos';
import { colors } from '../theme/colors';

const FLIP_MS = 1100;

/**
 * Looping start/end demo for an exercise. It only flips while its screen is in
 * focus (so nothing runs in the background), stops under Reduce Motion (a tap
 * flips it by hand there), and otherwise a tap pauses or resumes it. Renders nothing when the exercise has no demo.
 * Give it a key of the exercise id so it restarts on the first frame.
 */
export function ExerciseDemo({ exerciseId, height = 200 }: { exerciseId: string; height?: number }) {
  const frames = demos[exerciseId];
  const [frame, setFrame] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => sub.remove();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!frames || paused || reduceMotion) return;
      const t = setInterval(() => setFrame((f) => 1 - f), FLIP_MS);
      return () => clearInterval(t);
    }, [frames, paused, reduceMotion]),
  );

  if (!frames) return null;

  return (
    <Pressable
      onPress={() => (reduceMotion ? setFrame((f) => 1 - f) : setPaused((p) => !p))}
      accessibilityRole="button"
      accessibilityLabel={reduceMotion ? 'Show other position' : paused ? 'Play demo' : 'Pause demo'}
      style={[styles.box, { height }]}
    >
      {/* Both frames stay mounted so flipping is instant: only opacity changes. */}
      {frames.map((src, i) => (
        <Image
          key={i}
          source={src}
          resizeMode="cover"
          style={[StyleSheet.absoluteFill, { opacity: frame === i ? 1 : 0 }]}
        />
      ))}
      <View style={styles.badge}>
        <Text style={styles.badgeText}>
          {reduceMotion ? 'Tap to flip' : paused ? 'Paused' : 'Demo'}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    alignSelf: 'stretch',
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  badge: {
    position: 'absolute',
    left: 10,
    bottom: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  badgeText: { color: colors.textPrimary, fontSize: 12, fontWeight: '700' },
});
