import type { Difficulty, GeneratedSong, SongNote } from "../../types/rhythm";
import { getRandomDirection } from "./rhythmHelpers";

export const createSongFromAudioFile = async (
  file: File,
  difficulty: Difficulty,
): Promise<GeneratedSong> => {
  const AudioCtx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioCtx) {
    throw new Error("Din webbläsare saknar stöd för Web Audio API.");
  }

  const audioCtx = new AudioCtx();

  try {
    const arrayBuffer = await file.arrayBuffer();
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);

    const bpm = detectBpmFromBuffer(audioBuffer);
    const duration = audioBuffer.duration;
    const audioUrl = URL.createObjectURL(file);
    const cleanTitle =
      file.name.replace(/\.[^/.]+$/, "").slice(0, 26) || "Uppladdad låt";

    return buildSongChart({
      title: cleanTitle,
      bpm,
      duration,
      audioUrl,
      difficulty,
    });
  } finally {
    if (audioCtx.state !== "closed") {
      await audioCtx.close().catch(() => {});
    }
  }
};

interface ChartBaseParams {
  title: string;
  bpm: number;
  duration: number;
  audioUrl: string;
  difficulty: Difficulty;
}

export const buildSongChart = ({
  title,
  bpm,
  duration,
  audioUrl,
  difficulty,
}: ChartBaseParams): GeneratedSong => {
  const playableDuration = Math.max(0, duration - 2);
  const totalBeats = Math.floor((playableDuration / 60) * bpm);
  const notes: SongNote[] = [];

  const beatStep = difficulty === "Easy" ? 2 : 1;

  for (let beat = 4; beat < totalBeats; beat += beatStep) {
    notes.push({
      beat,
      direction: getRandomDirection(),
    });

    if (difficulty === "Hard" && beat % 2 === 0 && beat + 0.5 < totalBeats) {
      notes.push({
        beat: beat + 0.5,
        direction: getRandomDirection(),
      });
    }
  }

  const speedConfig: Record<
    Difficulty,
    { mult: number; min: number; max: number }
  > = {
    Easy: { mult: 0.32, min: 35, max: 48 },
    Medium: { mult: 0.4, min: 42, max: 58 },
    Hard: { mult: 0.48, min: 50, max: 72 },
  };

  const { mult, min, max } = speedConfig[difficulty];
  const fallSpeed = Math.min(max, Math.max(min, Math.round(bpm * mult)));

  return {
    title,
    bpm,
    duration,
    difficulty,
    fallSpeed,
    notes,
    audioUrl,
  };
};

const detectBpmFromBuffer = (buffer: AudioBuffer): number => {
  const channelData = buffer.getChannelData(0);
  const sampleRate = buffer.sampleRate;

  const maxSamples = Math.min(channelData.length, sampleRate * 30);
  const step = Math.floor(sampleRate / 100);
  const peaks: number[] = [];

  let maxAmplitude = 0;
  for (let i = 0; i < maxSamples; i += step) {
    const abs = Math.abs(channelData[i]);
    if (abs > maxAmplitude) maxAmplitude = abs;
  }

  const threshold = maxAmplitude * 0.75;
  const minPeakDistance = Math.floor(sampleRate * 0.3);
  let lastPeakIndex = -minPeakDistance;

  for (let i = 0; i < maxSamples; i += step) {
    if (
      Math.abs(channelData[i]) >= threshold &&
      i - lastPeakIndex >= minPeakDistance
    ) {
      peaks.push(i);
      lastPeakIndex = i;
    }
  }

  if (peaks.length < 2) return 120;

  const intervals: number[] = [];
  for (let i = 1; i < peaks.length; i++) {
    const secondsBetween = (peaks[i] - peaks[i - 1]) / sampleRate;
    let candidateBpm = 60 / secondsBetween;

    while (candidateBpm < 90) candidateBpm *= 2;
    while (candidateBpm > 160) candidateBpm /= 2;

    intervals.push(candidateBpm);
  }

  const avgBpm =
    intervals.reduce((sum, val) => sum + val, 0) / intervals.length;
  return Math.round(avgBpm);
};
