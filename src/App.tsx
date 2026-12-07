import { useState, useEffect, useRef, useCallback } from "react";
import type { Difficulty, GeneratedSong } from "./types/rhythm";
import { buildSongChart } from "./utils/rhythm/audioBeatGenerator";
import { PRESET_SONGS, loadPresetSong } from "./data/defaultSongs";
import { useRhythmGame } from "./hooks/rhythm/useRhythmGame";

import { SongDeck } from "./components/SongDeck/SongDeck";
import { StatsPanel } from "./components/StatsPanel/StatsPanel";
import { RhythmTrack } from "./components/RhythmTrack/RhythmTrack";
import { ResultModal } from "./components/ResultModal/ResultModal";
import "./App.scss";

export default function App() {
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");
  const [song, setSong] = useState<GeneratedSong | null>(null);
  const [isLoadingPreset, setIsLoadingPreset] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const activeBlobUrlRef = useRef<string | null>(null);
  const requestIdRef = useRef<number>(0);

  const replaceSongSafely = useCallback((nextSong: GeneratedSong) => {
    const previousBlob = activeBlobUrlRef.current;
    const nextBlob = nextSong.audioUrl.startsWith("blob:")
      ? nextSong.audioUrl
      : null;

    if (previousBlob && previousBlob !== nextBlob) {
      URL.revokeObjectURL(previousBlob);
    }

    activeBlobUrlRef.current = nextBlob;
    setSong(nextSong);
    setLoadError(null);
  }, []);

  useEffect(() => {
    return () => {
      if (activeBlobUrlRef.current) {
        URL.revokeObjectURL(activeBlobUrlRef.current);
        activeBlobUrlRef.current = null;
      }
    };
  }, []);

  const {
    notes,
    score,
    combo,
    maxCombo,
    multiplier,
    health,
    activeLane,
    hitEffect,
    feedback,
    isShaking,
    status,
    isPlaying,
    elapsedTime,
    totalDuration,
    hitStats,
    startGame,
    stopGame,
    triggerHit,
  } = useRhythmGame(song);

  useEffect(() => {
    const currentRequestId = ++requestIdRef.current;

    loadPresetSong(PRESET_SONGS[0], "Medium")
      .then((loadedSong) => {
        if (requestIdRef.current === currentRequestId) {
          replaceSongSafely(loadedSong);
        }
      })
      .catch((err: unknown) => {
        if (requestIdRef.current === currentRequestId) {
          const message =
            err instanceof Error
              ? err.message
              : "Kunde inte ladda standardlåt.";
          setLoadError(message);
        }
      })
      .finally(() => {
        if (requestIdRef.current === currentRequestId) {
          setIsLoadingPreset(false);
        }
      });
  }, [replaceSongSafely]);

  const handleSongGenerated = (newSong: GeneratedSong) => {
    requestIdRef.current++;
    setIsLoadingPreset(false);
    replaceSongSafely(newSong);
  };

  const handleSelectPreset = async (index: number) => {
    const currentRequestId = ++requestIdRef.current;
    setIsLoadingPreset(true);
    setLoadError(null);

    try {
      const loaded = await loadPresetSong(PRESET_SONGS[index], difficulty);
      if (requestIdRef.current === currentRequestId) {
        replaceSongSafely(loaded);
      }
    } catch (err: unknown) {
      if (requestIdRef.current === currentRequestId) {
        const message =
          err instanceof Error ? err.message : "Kunde inte byta standardlåt.";
        setLoadError(message);
      }
    } finally {
      if (requestIdRef.current === currentRequestId) {
        setIsLoadingPreset(false);
      }
    }
  };

  const handleDifficultyChange = (nextDifficulty: Difficulty) => {
    setDifficulty(nextDifficulty);
    if (song) {
      setSong(
        buildSongChart({
          title: song.title,
          bpm: song.bpm,
          duration: song.duration,
          audioUrl: song.audioUrl,
          difficulty: nextDifficulty,
        }),
      );
    }
  };

  return (
    <main className="rhythm-app">
      {!isPlaying && (
        <SongDeck
          presets={PRESET_SONGS}
          currentSong={song}
          difficulty={difficulty}
          disabled={isPlaying}
          isLoading={isLoadingPreset}
          onSelectPreset={handleSelectPreset}
          onSongGenerated={handleSongGenerated}
          onDifficultyChange={handleDifficultyChange}
        />
      )}

      {loadError && (
        <p className="rhythm-app__error" role="alert">
          {loadError}
        </p>
      )}

      <div className="rhythm-app__cabinet">
        <StatsPanel
          score={score}
          combo={combo}
          maxCombo={maxCombo}
          multiplier={multiplier}
          health={health}
          elapsedTime={elapsedTime}
          totalDuration={totalDuration}
        />

        <RhythmTrack
          notes={notes}
          activeLane={activeLane}
          hitEffect={hitEffect}
          feedback={feedback}
          isShaking={isShaking}
          onTrigger={triggerHit}
        />
      </div>

      <div className="rhythm-app__actions">
        {!isPlaying ? (
          <button
            type="button"
            className="rhythm-app__btn"
            onClick={startGame}
            disabled={!song || isLoadingPreset}
          >
            {isLoadingPreset
              ? "Laddar låt..."
              : !song
                ? "Välj eller ladda upp en låt"
                : "Starta bana"}
          </button>
        ) : (
          <button
            type="button"
            className="rhythm-app__btn rhythm-app__btn--stop"
            onClick={stopGame}
          >
            Avsluta
          </button>
        )}
        <p className="rhythm-app__hint">
          Använd piltangenterna (← ↓ ↑ →) eller klicka på knapparna
        </p>
      </div>

      <ResultModal
        status={status}
        songTitle={song?.title ?? ""}
        score={score}
        maxCombo={maxCombo}
        hitStats={hitStats}
        onPlayAgain={startGame}
        onClose={stopGame}
      />
    </main>
  );
}
