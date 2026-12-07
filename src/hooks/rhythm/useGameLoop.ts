import { useState, useEffect, useRef, useCallback } from "react";
import type { GeneratedSong, Note } from "../../types/rhythm";
import { calculateMsPerBeat } from "../../utils/rhythm/gameCalculations";
import { advanceNotesFrame } from "../../utils/rhythm/hitCalculations";

interface UseGameLoopParams {
  isPlaying: boolean;
  song: GeneratedSong | null;
  onMiss: (count: number) => void;
  onSongCleared: () => void;
}

export const useGameLoop = ({
  isPlaying,
  song,
  onMiss,
  onSongCleared,
}: UseGameLoopParams) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [elapsedTime, setElapsedTime] = useState<number>(0);

  const notesRef = useRef<Note[]>([]);
  const songStartTime = useRef<number>(0);
  const lastFrameTime = useRef<number>(0);
  const nextNoteIndex = useRef<number>(0);
  const hasClearedRef = useRef<boolean>(false);

  const syncNotes = useCallback((nextNotes: Note[]) => {
    notesRef.current = nextNotes;
    setNotes(nextNotes);
  }, []);

  const resetLoop = useCallback(() => {
    syncNotes([]);
    setElapsedTime(0);
    nextNoteIndex.current = 0;
    hasClearedRef.current = false;
    const now = performance.now();
    songStartTime.current = now;
    lastFrameTime.current = now;
  }, [syncNotes]);

  const clearNotes = useCallback(() => {
    syncNotes([]);
  }, [syncNotes]);

  useEffect(() => {
    if (!isPlaying || !song) return;

    let frameId: number | null = null;
    const msPerBeat = calculateMsPerBeat(song.bpm);

    const tick = (now: number) => {
      const deltaSeconds = (now - lastFrameTime.current) / 1000;
      const elapsedSongMs = now - songStartTime.current;
      lastFrameTime.current = now;

      setElapsedTime(Math.min(song.duration, elapsedSongMs / 1000));

      const spawnedNotes: Note[] = [...notesRef.current];
      while (
        nextNoteIndex.current < song.notes.length &&
        elapsedSongMs >= song.notes[nextNoteIndex.current].beat * msPerBeat
      ) {
        const songNote = song.notes[nextNoteIndex.current];
        spawnedNotes.push({
          id: nextNoteIndex.current + 1,
          direction: songNote.direction,
          y: 0,
        });
        nextNoteIndex.current++;
      }

      const { updatedNotes, missedCount } = advanceNotesFrame(
        spawnedNotes,
        song.fallSpeed,
        deltaSeconds,
      );

      syncNotes(updatedNotes);

      if (missedCount > 0) {
        onMiss(missedCount);
      }

      const isSongFinished =
        nextNoteIndex.current >= song.notes.length && updatedNotes.length === 0;

      if (isSongFinished) {
        if (!hasClearedRef.current) {
          hasClearedRef.current = true;
          onSongCleared();
        }
        return;
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }
    };
  }, [isPlaying, song, onMiss, onSongCleared, syncNotes]);

  return {
    notes,
    notesRef,
    syncNotes,
    elapsedTime,
    resetLoop,
    clearNotes,
  };
};
