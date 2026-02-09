
export enum AccentType {
  UK = 'UK',
  US = 'US',
  ALTERNATING = 'ALTERNATING'
}

export interface WordInfo {
  word: string;
  pos: string; // Part of Speech
  translation: string;
  definition: string;
}

export interface PlaybackSettings {
  accent: AccentType;
  repetitions: number;
  interval: number; // in seconds
  speed: number;
}

export interface PlayState {
  isPlaying: boolean;
  currentIndex: number;
  currentRepetition: number;
  isLoading: boolean;
}
