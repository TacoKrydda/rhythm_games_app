import { useState, useRef, useCallback } from "react";
import type { GameStatus, HitStats } from "../../types/rhythm";
import {
  GAME_CONFIG,
  INITIAL_HIT_STATS,
} from "../../utils/rhythm/gameConstants";
import {
  calculateMultiplier,
  clampHealth,
} from "../../utils/rhythm/gameCalculations";

interface ComboState {
  current: number;
  max: number;
}

export const useGameState = () => {
  const [score, setScore] = useState<number>(0);
  const [comboState, setComboState] = useState<ComboState>({
    current: 0,
    max: 0,
  });
  const [health, setHealth] = useState<number>(GAME_CONFIG.INITIAL_HEALTH);
  const [status, setStatus] = useState<GameStatus>("idle");
  const [hitStats, setHitStats] = useState<HitStats>(INITIAL_HIT_STATS);

  const healthRef = useRef<number>(GAME_CONFIG.INITIAL_HEALTH);
  const multiplier = calculateMultiplier(comboState.current);

  const updateHealth = useCallback((nextHealth: number) => {
    const clamped = clampHealth(nextHealth);
    healthRef.current = clamped;
    setHealth(clamped);
    return clamped;
  }, []);

  const resetState = useCallback(() => {
    setScore(0);
    setComboState({ current: 0, max: 0 });
    updateHealth(GAME_CONFIG.INITIAL_HEALTH);
    setHitStats(INITIAL_HIT_STATS);
  }, [updateHealth]);

  const registerHit = useCallback(
    (isPerfect: boolean, earnedPoints: number) => {
      setScore((prev) => prev + earnedPoints);
      setComboState((prev) => {
        const nextCurrent = prev.current + 1;
        return {
          current: nextCurrent,
          max: Math.max(prev.max, nextCurrent),
        };
      });
      setHitStats((prev) => ({
        ...prev,
        perfect: prev.perfect + (isPerfect ? 1 : 0),
        good: prev.good + (isPerfect ? 0 : 1),
      }));
      if (isPerfect) {
        updateHealth(healthRef.current + GAME_CONFIG.PERFECT_HEAL);
      }
    },
    [updateHealth],
  );

  const registerMiss = useCallback(
    (count = 1, onGameOver: () => void) => {
      setComboState((prev) => ({ ...prev, current: 0 }));
      setHitStats((prev) => ({ ...prev, miss: prev.miss + count }));

      const nextHealth = updateHealth(
        healthRef.current - count * GAME_CONFIG.MISS_PENALTY,
      );

      if (nextHealth === 0) {
        onGameOver();
        setStatus("gameover");
      }
    },
    [updateHealth],
  );

  return {
    score,
    combo: comboState.current,
    maxCombo: comboState.max,
    multiplier,
    health,
    status,
    setStatus,
    hitStats,
    resetState,
    registerHit,
    registerMiss,
  };
};
