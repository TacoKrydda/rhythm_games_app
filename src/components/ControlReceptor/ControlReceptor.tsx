import type { Direction, HitEffect } from "../../types/rhythm";
import { ARROW_SYMBOLS } from "../../utils/rhythm/rhythmHelpers";
import "./ControlReceptor.scss";

interface ControlReceptorProps {
  direction: Direction;
  isActive: boolean;
  hitEffect: HitEffect | null;
  onTrigger: (direction: Direction) => void;
}

export const ControlReceptor = ({
  direction,
  isActive,
  hitEffect,
  onTrigger,
}: ControlReceptorProps) => {
  const showBurst = hitEffect && hitEffect.direction === direction;

  return (
    <div className="receptor-wrapper">
      {showBurst && (
        <span
          key={hitEffect.id}
          className={`receptor-burst receptor-burst--${hitEffect.type}`}
          aria-hidden="true"
        />
      )}

      <button
        type="button"
        className={`receptor receptor--${direction} ${isActive ? "receptor--active" : ""}`}
        onClick={() => onTrigger(direction)}
        aria-label={`Tryck pil ${direction}`}
      >
        <span aria-hidden="true">{ARROW_SYMBOLS[direction]}</span>
      </button>
    </div>
  );
};
