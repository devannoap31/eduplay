export interface WritingCharacter {
  id: string;
  character: string;
  name: string;
  type: 'NUMBER' | 'ARABIC';
  strokePoints?: { x: number; y: number }[];
}

export interface ClassRoom {
  id: string;
  name: string;
  description?: string;
  level?: string;
  styleKey?: 'tk-a' | 'tk-b' | 'paud' | 'gabungan';
  isCombined?: boolean;
}

export interface Student {
  id: string;
  name: string;
  gender: 'L' | 'P';
  classId?: string;
}

export type GuidedWritingPlayMode = 'individual' | 'multiplayer';

export type GuidedWritingScreen =
  | 'modeSelect'
  | 'menu'
  | 'classPick'
  | 'studentPick'
  | 'studentList'
  | 'ready'
  | 'question'
  | 'reward'
  | 'allDone';

export type GuidedWritingMode = 'angka' | 'hijaiyah';

export interface GuidedWritingResult {
  studentId: string;
  classId?: string;
  sessionId?: string;
  clientRoundId?: string;
  playMode?: GuidedWritingPlayMode;
  mode: GuidedWritingMode;
  itemKey: string;
  questionIndex?: number;
  totalQuestions?: number;
  completed: boolean;
  durationMs: number;
  strokeCount: number;
  coverage: number;
  finishedAt: string;
}

export interface GuidedWritingProps {
  onExit?: () => void;
}

export interface GuidedWritingSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  volume: number;
}

export interface NumberAssetEntry {
  number: number;
  garis: string;
  jadi: string;
  arabName: string;
  arabLatin: string;
  speechText?: string;
}

export interface NumberLayoutConfig {
  /** Horizontal offset relative to shell container width (e.g. 0 = aligned). */
  x: number;
  /** Vertical offset relative to shell container height (e.g. 0 = aligned). */
  y: number;
  /** Width scale relative to shell container width (1 = 100% same size). */
  w: number;
}

export interface TracingMetrics {
  durationMs: number;
  strokeCount: number;
  coverage: number;
}
