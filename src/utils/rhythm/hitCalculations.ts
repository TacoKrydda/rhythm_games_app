import type { Direction, Note } from "../../types/rhythm";
import { GAME_CONFIG } from "./gameConstants";
import { calculateMultiplier } from "./gameCalculations";

export const evaluateNoteHit = (notes: Note[], direction: Direction) => {
  const targetIndex = notes.findIndex(
    (n) =>
      n.direction === direction &&
      Math.abs(n.y - GAME_CONFIG.HIT_LINE_Y) <= GAME_CONFIG.GOOD_WINDOW,
  );

  if (targetIndex === -1) return null;

  const distance = Math.abs(notes[targetIndex].y - GAME_CONFIG.HIT_LINE_Y);
  const isPerfect = distance <= GAME_CONFIG.PERFECT_WINDOW;

  return { targetIndex, isPerfect };
};

export const calculateEarnedPoints = (
  isPerfect: boolean,
  nextCombo: number,
): number => {
  const multiplier = calculateMultiplier(nextCombo);
  const basePoints = isPerfect
    ? GAME_CONFIG.BASE_POINTS_PERFECT
    : GAME_CONFIG.BASE_POINTS_GOOD;
  return Math.round(basePoints * multiplier);
};

export const advanceNotesFrame = (
  notes: Note[],
  fallSpeed: number,
  deltaSeconds: number,
) => {
  let missedCount = 0;
  const updatedNotes: Note[] = [];

  for (const note of notes) {
    const nextY = note.y + fallSpeed * deltaSeconds;
    if (nextY > GAME_CONFIG.HIT_LINE_Y + GAME_CONFIG.GOOD_WINDOW) {
      missedCount++;
    } else {
      updatedNotes.push({ ...note, y: nextY });
    }
  }

  return { updatedNotes, missedCount };
};
