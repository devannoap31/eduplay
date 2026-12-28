export type AnimalCategoryId =
  | 'all'
  | 'pets'
  | 'farm'
  | 'wild'
  | 'sea'
  | 'birds'
  | 'insects';

export type SpecificAnimalCategoryId = Exclude<AnimalCategoryId, 'all'>;

export interface AnimalCrop {
  /** Horizontal center of the animal inside the 1280x720 source image (0..1). */
  cx: number;
  /** Vertical center of the animal inside the 1280x720 source image (0..1). */
  cy: number;
  /** Width fraction of the 1280px source image to display inside the 4:3 portrait frame. */
  widthFrac: number;
  /** Optional CSS inset(...) clip values on the source 1280x720 image to hide neighbor artifacts. */
  clipInset?: string;
}

export interface WordMatchItem {
  id: string;
  word: string;
  assetKey: string;
  translation: string;
  category: SpecificAnimalCategoryId;
  crop?: AnimalCrop;
  imageUrl?: string;
  isCustom?: boolean;
}

export interface AnimalCategory {
  id: AnimalCategoryId;
  name: string;
  indonesianLabel: string;
  description: string;
  questionCount: number;
  maxScore: number;
  previewAssetKey: string;
  previewCrop: AnimalCrop;
  badgeColor: string;
}

export interface QuizQuestion {
  animal: WordMatchItem;
  options: string[];
}

export type GameScreen = 'students' | 'dashboard' | 'category' | 'instructions' | 'playing' | 'result';

export type BackgroundId = 'bg-1.webp' | 'bg-2.webp' | 'bg-3.webp' | 'bg-4.webp' | 'bg-5.webp';

export interface StudentPlayer {
  id: string;
  name: string;
  isMock?: boolean;
}

export interface StudentRoundRecord {
  studentId: string;
  studentName: string;
  categoryName: string;
  score: number;
  maxScore: number;
  correctCount: number;
  totalQuestions: number;
  stars: number;
}
