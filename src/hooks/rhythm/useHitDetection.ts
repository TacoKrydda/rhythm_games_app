import { useCallback } from "react";
import type { Direction, Note } from "../../types/rhythm";
import {
  calculateEarnedPoints,
  evaluateNoteHit,
} from "../../utils/rhythm/hitCalculations";

interface UseHitDetectionParams {
  isPlaying: boolean;
  combo: number;
  notesRef: React.MutableRefObject<Note[]>;
  syncNotes: (nextNotes: Note[]) => void;
  onFlashLane: (dir: Direction) => void;
  onTriggerBeam: (dir: Direction, type: "perfect" | "good") => void;
  onTriggerPopup: (rating: "PERFECT!" | "GOOD!", points: number) => void;
  onValidHit: (isPerfect: boolean, earnedPoints: number) => void;
  onMiss: () => void;
}

export const useHitDetection = ({
  isPlaying,
  combo,
  notesRef,
  syncNotes,
  onFlashLane,
  onTriggerBeam,
  onTriggerPopup,
  onValidHit,
  onMiss,
}: UseHitDetectionParams) => {
  const triggerHit = useCallback(
    (direction: Direction) => {
      if (!isPlaying) return;

      onFlashLane(direction);

      const currentNotes = notesRef.current;
      const hitResult = evaluateNoteHit(currentNotes, direction);

      if (!hitResult) {
        onMiss();
        return;
      }

      const { targetIndex, isPerfect } = hitResult;
      const earnedPoints = calculateEarnedPoints(isPerfect, combo + 1);
      const remainingNotes = currentNotes.filter(
        (_, idx) => idx !== targetIndex,
      );

      syncNotes(remainingNotes);

      onTriggerBeam(direction, isPerfect ? "perfect" : "good");
      onTriggerPopup(isPerfect ? "PERFECT!" : "GOOD!", earnedPoints);
      onValidHit(isPerfect, earnedPoints);
    },
    [
      isPlaying,
      combo,
      notesRef,
      syncNotes,
      onFlashLane,
      onTriggerBeam,
      onTriggerPopup,
      onValidHit,
      onMiss,
    ],
  );

  return { triggerHit };
};
