import type { GameStatus, HitStats } from "../../types/rhythm";
import "./ResultModal.scss";

interface ResultModalProps {
  status: GameStatus;
  songTitle: string;
  score: number;
  maxCombo: number;
  hitStats: HitStats;
  onPlayAgain: () => void;
  onClose: () => void;
}

export const ResultModal = ({
  status,
  songTitle,
  score,
  maxCombo,
  hitStats,
  onPlayAgain,
  onClose,
}: ResultModalProps) => {
  if (status !== "gameover" && status !== "cleared") {
    return null;
  }

  const isCleared = status === "cleared";

  return (
    <div
      className="result-modal__backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-modal-title"
    >
      <div
        className={`result-modal ${isCleared ? "result-modal--cleared" : "result-modal--fail"}`}
      >
        <h2 id="result-modal-title" className="result-modal__title">
          {isCleared ? "STAGE CLEARED!" : "GAME OVER"}
        </h2>

        <p className="result-modal__song">{songTitle}</p>

        <dl className="result-modal__stats">
          <div className="result-modal__stat-box">
            <dt>SLUTPOÄNG</dt>
            <dd>{score}</dd>
          </div>
          <div className="result-modal__stat-box">
            <dt>MAX KOMBO</dt>
            <dd>{maxCombo}x</dd>
          </div>
        </dl>

        <dl className="result-modal__breakdown" aria-label="Träffstatistik">
          <div className="result-modal__breakdown-item result-modal__breakdown-item--perfect">
            <dt>PERFECT</dt>
            <dd>{hitStats.perfect}</dd>
          </div>
          <div className="result-modal__breakdown-item result-modal__breakdown-item--good">
            <dt>GOOD</dt>
            <dd>{hitStats.good}</dd>
          </div>
          <div className="result-modal__breakdown-item result-modal__breakdown-item--miss">
            <dt>MISS</dt>
            <dd>{hitStats.miss}</dd>
          </div>
        </dl>

        <div className="result-modal__actions">
          <button
            type="button"
            className="result-modal__btn result-modal__btn--primary"
            onClick={onPlayAgain}
            autoFocus
          >
            Spela igen
          </button>
          <button
            type="button"
            className="result-modal__btn result-modal__btn--secondary"
            onClick={onClose}
          >
            Byt låt / Stäng
          </button>
        </div>
      </div>
    </div>
  );
};
