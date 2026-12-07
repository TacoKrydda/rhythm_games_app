export type Direction = "left" | "down" | "up" | "right";

export type Difficulty = "Easy" | "Medium" | "Hard";

export type HitRating = "PERFECT!" | "GOOD!" | "MISS!" | null;

export type GameStatus = "idle" | "playing" | "gameover" | "cleared";

export interface Note {
  id: number;
  direction: Direction;
  y: number;
}

export interface HitEffect {
  id: number;
  direction: Direction;
  type: "perfect" | "good";
}

export interface FloatingFeedback {
  id: number;
  rating: Exclude<HitRating, null>;
  points?: number;
}

export interface SongNote {
  beat: number;
  direction: Direction;
}

export interface GeneratedSong {
  title: string;
  bpm: number;
  duration: number;
  difficulty: Difficulty;
  fallSpeed: number;
  notes: SongNote[];
  audioUrl: string;
}

export interface HitStats {
  perfect: number;
  good: number;
  miss: number;
}
