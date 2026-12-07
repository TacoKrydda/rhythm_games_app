import type { Difficulty, GeneratedSong } from "../types/rhythm";
import { createSongFromAudioFile } from "../utils/rhythm/audioBeatGenerator";

export interface PresetSongMeta {
  id: string;
  title: string;
  audioUrl: string;
}

export const PRESET_SONGS: PresetSongMeta[] = [
  {
    id: "preset-1",
    title: "Tove Lo - Blood In Your Eyes (From Grand Theft Auto VI_ The Album)",
    audioUrl:
      "/rhythm_games_app/songs/Tove Lo - Blood In Your Eyes (From Grand Theft Auto VI_ The Album).mp3",
  },
  {
    id: "preset-2",
    title: "Zara Larsson - Fast Emotion (From Grand Theft Auto VI_ The Album)",
    audioUrl:
      "/rhythm_games_app/songs/Zara Larsson - Fast Emotion (From Grand Theft Auto VI_ The Album).mp3",
  },
];

export const loadPresetSong = async (
  preset: PresetSongMeta,
  difficulty: Difficulty,
): Promise<GeneratedSong> => {
  const response = await fetch(preset.audioUrl);
  if (!response.ok) {
    throw new Error(
      `Kunde inte hämta ${preset.title} (HTTP ${response.status})`,
    );
  }

  const blob = await response.blob();
  const file = new File([blob], `${preset.title}.mp3`, { type: "audio/mpeg" });

  const generated = await createSongFromAudioFile(file, difficulty);

  if (generated.audioUrl.startsWith("blob:")) {
    URL.revokeObjectURL(generated.audioUrl);
  }

  return {
    ...generated,
    title: preset.title,
    audioUrl: preset.audioUrl,
  };
};
