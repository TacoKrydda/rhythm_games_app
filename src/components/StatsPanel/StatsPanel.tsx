import { formatTime } from "../../utils/rhythm/rhythmHelpers";
import "./StatsPanel.scss";

interface StatsPanelProps {
  score: number;
  combo: number;
  maxCombo: number;
  multiplier: number;
  health: number;
  elapsedTime: number;
  totalDuration: number;
}

export const StatsPanel = ({
  score,
  combo,
  maxCombo,
  multiplier,
  health,
  elapsedTime,
  totalDuration,
}: StatsPanelProps) => {
  const comboProgress = Math.min(100, (combo % 10) * 10);
  const isLowHealth = health <= 30;

  return (
    <aside className="stats-panel" aria-label="Spelstatistik">
      <div className="stats-panel__group stats-panel__group--score">
        <span className="stats-panel__label">SCORE</span>
        <strong className="stats-panel__value">{score}</strong>
      </div>

      <div className="stats-panel__group stats-panel__group--time">
        <span className="stats-panel__label">TIME</span>
        <strong className="stats-panel__time-value">
          {formatTime(elapsedTime)}{" "}
          <span className="stats-panel__time-total">
            / {formatTime(totalDuration)}
          </span>
        </strong>
      </div>

      <div className="stats-panel__group stats-panel__group--health">
        <div className="stats-panel__health-header">
          <span className="stats-panel__label">HEALTH</span>
          <span className="stats-panel__health-text">{health}%</span>
        </div>
        <div
          className="stats-panel__health-bar"
          role="progressbar"
          aria-valuenow={health}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Livmätare"
        >
          <div
            className={`stats-panel__health-fill ${isLowHealth ? "stats-panel__health-fill--danger" : ""}`}
            style={{ width: `${health}%` }}
          />
        </div>
      </div>

      <div className="stats-panel__combo-box">
        <div className="stats-panel__meter" aria-hidden="true">
          <div
            className="stats-panel__meter-fill"
            style={{ height: `${comboProgress}%` }}
          />
        </div>
        <div className="stats-panel__combo-info">
          <div className="stats-panel__combo-header">
            <span className="stats-panel__label">COMBO</span>
            <span
              className={`stats-panel__multiplier ${multiplier > 1 ? "stats-panel__multiplier--boosted" : ""}`}
            >
              {multiplier}x
            </span>
          </div>
          <strong className="stats-panel__combo-value">{combo}</strong>
          <span className="stats-panel__sub">MAX: {maxCombo}</span>
        </div>
      </div>
    </aside>
  );
};
