export type PlayerMode = 'individual' | 'multiplayer';

export type MathMode = 'number-shooting' | 'addition' | 'subtraction' | 'mixed';

export type QuestionKind = Exclude<MathMode, 'mixed'>;

export type SetupStep = 'tutorial' | 'player-mode' | 'student-select' | 'math-mode';

export type GamePhase = 'setup' | 'countdown' | 'playing' | 'finished';

export interface Student {
  id: string;
  name: string;
  gender?: 'L' | 'P';
}

export type BubbleColor = 'blue' | 'green' | 'pink' | 'purple' | 'yellow';

export type BubbleStatus = 'active' | 'targeted' | 'popping' | 'missed';

export interface WaveConfig {
  wave: 1 | 2 | 3;
  label: string;
  speedBadge: string;
  targetPops: number;
  riseSpeedPctPerSec: number;
  spawnIntervalMs: number;
  maxActiveBubbles: number;
  swayAmplitudePx: number;
}

export interface MathQuestion {
  id: string;
  kind: QuestionKind;
  prompt: string;
  answer: number;
}

export interface BubbleEntity {
  id: string;
  value: number;
  color: BubbleColor;
  /** Horizontal center within arena (percentage 12..88) */
  xPct: number;
  /** Vertical center within arena (percentage 18..96) */
  yPct: number;
  /** Visual size multiplier for gentle organic variety */
  sizeScale: number;
  /** Slight per-bubble vertical speed multiplier */
  speedMultiplier: number;
  /** Horizontal sway duration in ms for Anime.js */
  swayDurationMs: number;
  status: BubbleStatus;
}

export interface ProjectileEntity {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  angleDeg: number;
  targetBubbleId: string;
}

export interface PopEffectEntity {
  id: string;
  xPct: number;
  yPct: number;
  sizePx: number;
}

export interface ArenaStats {
  playerId: string;
  playerName: string;
  score: number;
  correctCount: number;
  missCount: number;
  currentWave: 1 | 2 | 3;
  waveProgress: number;
  completedWaves: number;
}

export interface GameResultSummary {
  playerMode: PlayerMode;
  mathMode: MathMode;
  durationSeconds: number;
  players: ArenaStats[];
}

export interface NumberRushChallenge {
  id: string;
  level: number;
  targetNumber: number;
  options: number[];
  timeLimitSec: number;
}
