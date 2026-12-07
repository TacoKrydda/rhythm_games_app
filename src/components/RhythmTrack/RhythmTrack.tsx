import type {
  Direction,
  FloatingFeedback,
  HitEffect,
  Note,
} from "../../types/rhythm";
import { ARROW_SYMBOLS, DIRECTIONS } from "../../utils/rhythm/rhythmHelpers";
import { ControlReceptor } from "../ControlReceptor/ControlReceptor";
import "./RhythmTrack.scss";

interface RhythmTrackProps {
  notes: Note[];
  activeLane: Direction | null;
  hitEffect: HitEffect | null;
  feedback: FloatingFeedback | null;
  isShaking: boolean;
  onTrigger: (direction: Direction) => void;
}

export const RhythmTrack = ({
  notes,
  activeLane,
  hitEffect,
  feedback,
  isShaking,
  onTrigger,
}: RhythmTrackProps) => {
  return (
    <section
      className={`rhythm-track ${isShaking ? "rhythm-track--shake" : ""}`}
      aria-label="Notbana"
    >
      <div className="rhythm-track__lanes">
        {DIRECTIONS.map((dir) => {
          const isHitLane = hitEffect?.direction === dir;

          return (
            <div
              key={dir}
              className={`rhythm-track__lane rhythm-track__lane--${dir}`}
            >
              {isHitLane && (
                <div
                  key={hitEffect.id}
                  className={`rhythm-track__beam rhythm-track__beam--${hitEffect.type}`}
                  aria-hidden="true"
                />
              )}

              {notes
                .filter((note) => note.direction === dir)
                .map((note) => (
                  <div
                    key={note.id}
                    className={`rhythm-track__note rhythm-track__note--${dir}`}
                    style={{ top: `${note.y}%` }}
                    aria-hidden="true"
                  >
                    {ARROW_SYMBOLS[dir]}
                  </div>
                ))}
            </div>
          );
        })}
      </div>

      <div className="rhythm-track__popup-zone" aria-live="polite">
        {feedback && (
          <div
            key={feedback.id}
            className={`rhythm-track__popup rhythm-track__popup--${feedback.rating.replace("!", "").toLowerCase()}`}
          >
            <span className="rhythm-track__popup-title">{feedback.rating}</span>
            {feedback.points !== undefined && (
              <span className="rhythm-track__popup-points">
                +{feedback.points}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="rhythm-track__hit-line" aria-hidden="true" />

      <div className="rhythm-track__controls">
        {DIRECTIONS.map((dir) => (
          <ControlReceptor
            key={dir}
            direction={dir}
            isActive={activeLane === dir}
            hitEffect={hitEffect}
            onTrigger={onTrigger}
          />
        ))}
      </div>
    </section>
  );
};
