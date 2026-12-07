import { useState, useRef, useCallback, useEffect } from "react";
import type {
  Direction,
  FloatingFeedback,
  HitEffect,
  HitRating,
} from "../../types/rhythm";
import { GAME_CONFIG } from "../../utils/rhythm/gameConstants";

type TimerKey = "lane" | "beam" | "popup" | "shake";

export const useGameEffects = () => {
  const [rating, setRating] = useState<HitRating>(null);
  const [activeLane, setActiveLane] = useState<Direction | null>(null);
  const [hitEffect, setHitEffect] = useState<HitEffect | null>(null);
  const [feedback, setFeedback] = useState<FloatingFeedback | null>(null);
  const [isShaking, setIsShaking] = useState<boolean>(false);

  const timers = useRef<Record<TimerKey, number | null>>({
    lane: null,
    beam: null,
    popup: null,
    shake: null,
  });

  const clearTimer = useCallback((key: TimerKey) => {
    const id = timers.current[key];
    if (id !== null) {
      window.clearTimeout(id);
      timers.current[key] = null;
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    clearTimer("lane");
    clearTimer("beam");
    clearTimer("popup");
    clearTimer("shake");
  }, [clearTimer]);

  const resetEffects = useCallback(() => {
    clearAllTimers();
    setRating(null);
    setActiveLane(null);
    setHitEffect(null);
    setFeedback(null);
    setIsShaking(false);
  }, [clearAllTimers]);

  const flashLane = useCallback(
    (direction: Direction) => {
      setActiveLane(direction);
      clearTimer("lane");
      timers.current.lane = window.setTimeout(() => {
        timers.current.lane = null;
        setActiveLane(null);
      }, GAME_CONFIG.LANE_ACTIVE_DURATION_MS);
    },
    [clearTimer],
  );

  const triggerHitBeam = useCallback(
    (direction: Direction, type: "perfect" | "good") => {
      clearTimer("beam");
      setHitEffect({ id: performance.now(), direction, type });
      timers.current.beam = window.setTimeout(() => {
        timers.current.beam = null;
        setHitEffect(null);
      }, GAME_CONFIG.EFFECT_DURATION_MS);
    },
    [clearTimer],
  );

  const triggerPopup = useCallback(
    (nextRating: Exclude<HitRating, null>, points?: number) => {
      setRating(nextRating);
      clearTimer("popup");
      setFeedback({ id: performance.now(), rating: nextRating, points });
      timers.current.popup = window.setTimeout(() => {
        timers.current.popup = null;
        setFeedback(null);
      }, GAME_CONFIG.FEEDBACK_DURATION_MS);

      if (nextRating === "MISS!") {
        clearTimer("shake");
        setIsShaking(true);
        timers.current.shake = window.setTimeout(() => {
          timers.current.shake = null;
          setIsShaking(false);
        }, GAME_CONFIG.SHAKE_DURATION_MS);
      }
    },
    [clearTimer],
  );

  useEffect(() => () => clearAllTimers(), [clearAllTimers]);

  return {
    rating,
    activeLane,
    hitEffect,
    feedback,
    isShaking,
    flashLane,
    triggerHitBeam,
    triggerPopup,
    resetEffects,
  };
};
