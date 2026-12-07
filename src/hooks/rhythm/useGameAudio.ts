import { useRef, useCallback, useEffect } from "react";
import { GAME_CONFIG } from "../../utils/rhythm/gameConstants";

export const useGameAudio = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const delayTimeoutRef = useRef<number | null>(null);

  const stopAudio = useCallback(() => {
    if (delayTimeoutRef.current !== null) {
      window.clearTimeout(delayTimeoutRef.current);
      delayTimeoutRef.current = null;
    }
    if (audioRef.current !== null) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  }, []);

  const playAudioWithDelay = useCallback(
    (audioUrl: string, delayMs: number) => {
      stopAudio();
      const audio = new Audio(audioUrl);
      audio.volume = GAME_CONFIG.AUDIO_VOLUME;
      audioRef.current = audio;

      delayTimeoutRef.current = window.setTimeout(() => {
        delayTimeoutRef.current = null;
        audio.play().catch((err: unknown) => {
          if (import.meta.env.DEV) {
            console.warn("Kunde inte starta ljuduppspelning:", err);
          }
        });
      }, delayMs);
    },
    [stopAudio],
  );

  useEffect(() => () => stopAudio(), [stopAudio]);

  return { playAudioWithDelay, stopAudio };
};
