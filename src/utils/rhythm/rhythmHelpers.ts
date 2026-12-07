import type { Direction } from "../../types/rhythm";

export const DIRECTIONS: Direction[] = ["left", "down", "up", "right"];

export const ARROW_SYMBOLS: Record<Direction, string> = {
  left: "←",
  down: "↓",
  up: "↑",
  right: "→",
};

export const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowLeft: "left",
  ArrowDown: "down",
  ArrowUp: "up",
  ArrowRight: "right",
};

export const getRandomDirection = (): Direction => {
  const index = Math.floor(Math.random() * DIRECTIONS.length);
  return DIRECTIONS[index];
};

export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};
