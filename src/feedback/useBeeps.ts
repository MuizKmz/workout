import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useEffect } from 'react';

// Short beep for 3-2-1, long beep for "go". Players are created once per screen
// and released automatically when the screen closes.
export function useBeeps() {
  const short = useAudioPlayer(require('../../assets/sounds/beep-short.wav'));
  const long = useAudioPlayer(require('../../assets/sounds/beep-long.wav'));

  useEffect(() => {
    // Duck (lower) your music for the beep instead of stopping it.
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' }).catch(() => {});
  }, []);

  return {
    tick() {
      short.seekTo(0);
      short.play();
    },
    go() {
      long.seekTo(0);
      long.play();
    },
  };
}
