import { useState, useRef } from "react";
import type { Difficulty, GeneratedSong } from "../../types/rhythm";
import type { PresetSongMeta } from "../../data/defaultSongs";
import { createSongFromAudioFile } from "../../utils/rhythm/audioBeatGenerator";
import "./SongDeck.scss";

interface SongDeckProps {
  presets: PresetSongMeta[];
  currentSong: GeneratedSong | null;
  difficulty: Difficulty;
  disabled: boolean;
  isLoading: boolean;
  onSelectPreset: (index: number) => void;
  onSongGenerated: (song: GeneratedSong) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
}

const DIFFICULTIES: Difficulty[] = ["Easy", "Medium", "Hard"];

export const SongDeck = ({
  presets,
  currentSong,
  difficulty,
  disabled,
  isLoading,
  onSelectPreset,
  onSongGenerated,
  onDifficultyChange,
}: SongDeckProps) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const generated = await createSongFromAudioFile(file, difficulty);
      onSongGenerated(generated);
    } catch {
      setError("Kunde inte läsa ljudfilen. Prova en annan MP3.");
    } finally {
      setIsAnalyzing(false);
      e.target.value = "";
    }
  };

  const busy = disabled || isLoading || isAnalyzing;

  return (
    <section className="song-deck" aria-label="Låt- och svårighetsval">
      <div className="song-deck__tracks">
        <div className="song-deck__select-wrap">
          <span className="song-deck__icon" aria-hidden="true">
            ♪
          </span>
          <select
            className="song-deck__select"
            aria-label="Välj standardlåt"
            disabled={busy}
            value={presets.findIndex(
              (p) => p.audioUrl === currentSong?.audioUrl,
            )}
            onChange={(e) => {
              const idx = Number(e.target.value);
              if (idx >= 0) onSelectPreset(idx);
            }}
          >
            {currentSong &&
              !presets.some((p) => p.audioUrl === currentSong.audioUrl) && (
                <option value={-1}>{currentSong.title} (Egen MP3)</option>
              )}
            {presets.map((preset, index) => (
              <option key={preset.id} value={index}>
                {preset.title}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="song-deck__upload-btn"
          disabled={busy}
          onClick={() => fileInputRef.current?.click()}
          title="Ladda upp egen MP3-fil"
        >
          {isAnalyzing ? "Läser..." : "+ Egen MP3"}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          className="song-deck__hidden-input"
          onChange={handleFileChange}
        />
      </div>

      <div className="song-deck__footer">
        <div className="song-deck__meta">
          {isLoading || isAnalyzing ? (
            <span>Analyserar rytm...</span>
          ) : currentSong ? (
            <>
              <span className="song-deck__bpm">{currentSong.bpm} BPM</span>
              <span className="song-deck__dot">•</span>
              <span>{currentSong.notes.length} noter</span>
            </>
          ) : (
            <span>Ingen låt vald</span>
          )}
        </div>

        <div
          className="song-deck__difficulties"
          role="group"
          aria-label="Svårighetsgrad"
        >
          {DIFFICULTIES.map((level) => (
            <button
              key={level}
              type="button"
              disabled={busy}
              onClick={() => onDifficultyChange(level)}
              className={`song-deck__diff-btn ${
                difficulty === level ? "song-deck__diff-btn--active" : ""
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="song-deck__error">{error}</p>}
    </section>
  );
};
