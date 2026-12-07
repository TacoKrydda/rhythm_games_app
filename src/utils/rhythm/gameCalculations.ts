import { GAME_CONFIG } from "./gameConstants";

export const calculateMultiplier = (combo: number): number => {
  return (
    1 +
    Math.floor(combo / GAME_CONFIG.COMBO_STEP_FOR_MULTIPLIER) *
      GAME_CONFIG.MULTIPLIER_INCREMENT
  );
};

export const calculateTravelTimeMs = (fallSpeed: number): number => {
  return (GAME_CONFIG.HIT_LINE_Y / fallSpeed) * 1000;
};

export const calculateMsPerBeat = (bpm: number): number => {
  return (60 / bpm) * 1000;
};

export const clampHealth = (health: number): number => {
  return Math.max(0, Math.min(GAME_CONFIG.INITIAL_HEALTH, health));
};
