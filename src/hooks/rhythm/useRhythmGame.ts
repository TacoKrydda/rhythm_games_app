import { useCallback } from "react";
import type { GeneratedSong } from "../../types/rhythm";
import { calculateTravelTimeMs } from "../../utils/rhythm/gameCalculations";
import { useGameState } from "./useGameState";
import { useGameAudio } from "./useGameAudio";
import { useGameEffects } from "./useGameEffects";
import { useGameLoop } from "./useGameLoop";
import { useHitDetection } from "./useHitDetection";
import { useKeyboardControls } from "./useKeyboardControls";

export const useRhythmGame = (song: GeneratedSong | null) => {
  const {
    score,
    combo,
    maxCombo,
    multiplier,
    health,
    status,
    setStatus,
    hitStats,
    resetState,
    registerHit,
    registerMiss,
  } = useGameState();

  const { playAudioWithDelay, stopAudio } = useGameAudio();

  const {
    rating,
    activeLane,
    hitEffect,
    feedback,
    isShaking,
    flashLane,
    triggerHitBeam,
    triggerPopup,
    resetEffects,
  } = useGameEffects();

  const isPlaying = status === "playing";

  const handleSongCleared = useCallback(() => {
    stopAudio();
    setStatus((current) => (current === "playing" ? "cleared" : current));
  }, [stopAudio, setStatus]);

  const handleMiss = useCallback(
    (count = 1) => {
      triggerPopup("MISS!");
      registerMiss(count, stopAudio);
    },
    [triggerPopup, registerMiss, stopAudio],
  );

  const { notes, notesRef, syncNotes, elapsedTime, resetLoop, clearNotes } =
    useGameLoop({
      isPlaying,
      song,
      onMiss: handleMiss,
      onSongCleared: handleSongCleared,
    });

  const handleSingleMiss = useCallback(() => handleMiss(1), [handleMiss]);

  const { triggerHit } = useHitDetection({
    isPlaying,
    combo,
    notesRef,
    syncNotes,
    onFlashLane: flashLane,
    onTriggerBeam: triggerHitBeam,
    onTriggerPopup: triggerPopup,
    onValidHit: registerHit,
    onMiss: handleSingleMiss,
  });

  useKeyboardControls(isPlaying, triggerHit);

  const startGame = useCallback(() => {
    if (!song) return;
    resetState();
    resetEffects();
    resetLoop();

    const travelTimeMs = calculateTravelTimeMs(song.fallSpeed);
    playAudioWithDelay(song.audioUrl, travelTimeMs);
    setStatus("playing");
  }, [
    song,
    resetState,
    resetEffects,
    resetLoop,
    playAudioWithDelay,
    setStatus,
  ]);

  const stopGame = useCallback(() => {
    stopAudio();
    resetState();
    resetEffects();
    clearNotes();
    setStatus("idle");
  }, [stopAudio, resetState, resetEffects, clearNotes, setStatus]);

  return {
    notes,
    score,
    combo,
    maxCombo,
    multiplier,
    health,
    rating,
    activeLane,
    hitEffect,
    feedback,
    isShaking,
    status,
    isPlaying,
    elapsedTime,
    totalDuration: song?.duration ?? 0,
    hitStats,
    startGame,
    stopGame,
    triggerHit,
  };
};
