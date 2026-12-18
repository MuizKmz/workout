import { useFocusEffect } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { demos, videos } from '../data/demos';
import { colors } from '../theme/colors';

const FLIP_MS = 1100;

type Props = { exerciseId: string; height?: number };

/**
 * Technique demo for an exercise: a looping video when we have one, else the
 * start/end photos flipping. It only moves while its screen is in focus, stays
 * still under Reduce Motion, and a tap pauses or resumes it. Renders nothing when
 * the exercise has neither. Give it a key of the exercise id so it restarts cleanly.
 */
export function ExerciseDemo({ exerciseId, height = 200 }: Props) {
  const reduceMotion = useReduceMotion();
  const video = videos[exerciseId];
  if (video != null) return <VideoDemo source={video} height={height} reduceMotion={reduceMotion} />;
  if (demos[exerciseId]) return <PhotoDemo exerciseId={exerciseId} height={height} reduceMotion={reduceMotion} />;
  return null;
}

function VideoDemo({ source, height, reduceMotion }: { source: number; height: number; reduceMotion: boolean }) {
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  // Under Reduce Motion the video waits for a tap; otherwise it plays straight away.
  const paused = userPaused ?? reduceMotion;
  const player = useVideoPlayer(source, (p) => {
    p.loop = true;
    p.muted = true;
  });

  // Play only while this screen is visible; the player is released on unmount.
  useFocusEffect(
    useCallback(() => {
      if (paused) return;
      player.play();
      return () => player.pause();
    }, [player, paused]),
  );

  return (
    <Pressable
      onPress={() => setUserPaused(!paused)}
      accessibilityRole="button"
      accessibilityLabel={paused ? 'Play demo video' : 'Pause demo video'}
      style={[styles.box, { height }]}
    >
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={false}
        pointerEvents="none"
      />
      <Badge text={paused ? 'Paused · tap to play' : 'Video'} />
    </Pressable>
  );
}

function PhotoDemo({ exerciseId, height, reduceMotion }: { exerciseId: string; height: number; reduceMotion: boolean }) {
  const frames = demos[exerciseId];
  const [frame, setFrame] = useState(0);
  const [paused, setPaused] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (paused || reduceMotion) return;
      const t = setInterval(() => setFrame((f) => 1 - f), FLIP_MS);
      return () => clearInterval(t);
    }, [paused, reduceMotion]),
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
          resizeMode="contain"
          style={[StyleSheet.absoluteFill, { opacity: frame === i ? 1 : 0 }]}
        />
      ))}
      <Badge text={reduceMotion ? 'Tap to flip' : paused ? 'Paused' : 'Photos'} />
    </Pressable>
  );
}

function Badge({ text }: { text: string }) {
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{text}</Text>
    </View>
  );
}

function useReduceMotion() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setOn);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setOn);
    return () => sub.remove();
  }, []);
  return on;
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
