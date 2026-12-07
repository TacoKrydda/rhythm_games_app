import { useEffect } from "react";
import type { Direction } from "../../types/rhythm";
import { KEY_TO_DIRECTION } from "../../utils/rhythm/rhythmHelpers";

const isFormElement = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  const tagName = target.tagName;
  return (
    tagName === "INPUT" ||
    tagName === "SELECT" ||
    tagName === "TEXTAREA" ||
    target.isContentEditable
  );
};

export const useKeyboardControls = (
  isPlaying: boolean,
  onTrigger: (direction: Direction) => void,
) => {
  useEffect(() => {
    if (!isPlaying) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isFormElement(e.target)) return;

      const direction = KEY_TO_DIRECTION[e.key];
      if (direction) {
        e.preventDefault();
        onTrigger(direction);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, onTrigger]);
};
