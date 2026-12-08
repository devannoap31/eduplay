export type GameState =
  | 'welcome'
  | 'tutorial'
  | 'learning'
  | 'playing'
  | 'checking'
  | 'correct'
  | 'retry'
  | 'completed'

export type GameMode = 'color' | 'shape' | 'category'

export type SortColor = 'red' | 'yellow' | 'blue' | 'green' | 'orange' | 'purple'

export type ShapeKind = 'circle' | 'triangle' | 'square' | 'star'

export type CategoryKind = 'fruit' | 'animal' | 'school'

export type ObjectVariant =
  | 'ball'
  | 'cup'
  | 'bag'
  | 'shoes'
  | 'apple'
  | 'banana'
  | 'strawberry'
  | 'star'
  | 'whale'
  | 'leaf'
  | 'frog'
  | 'umbrella'
  | 'orange'
  | 'carrot'
  | 'grape'
  | 'eggplant'
  | 'donut'
  | 'clock'
  | 'pizza'
  | 'tent'
  | 'gift'
  | 'window'
  | 'pencil'
  | 'book'
  | 'fish'
  | 'butterfly'

export type MascotMood = 'wave' | 'point' | 'happy' | 'encourage' | 'dance'

export interface GameObjectItem {
  id: string
  name: string
  spokenName: string
  correctSentence: string
  targetKey: string
  color: SortColor
  shape?: ShapeKind
  category?: CategoryKind
  variant: ObjectVariant
  hint: string
  sorted: boolean
}

export interface BasketConfig {
  id: string
  targetKey: string
  label: string
  accentHex: string
  lightHex: string
  rimHex: string
  shadowHex: string
  badgeBgClass: string
  ringClass: string
  shapeKind?: ShapeKind
  categoryKind?: CategoryKind
}

export interface LearningChoiceItem {
  id: string
  name: string
  color: SortColor
  colorLabel: string
  variant: ObjectVariant
}

export interface ColorLearningChallenge {
  targetColor: SortColor
  targetLabel: string
  accentHex: string
  bgHex: string
  promptText: string
  choices: LearningChoiceItem[]
}

export interface GameLevel {
  id: string
  mode: GameMode
  title: string
  subtitle: string
  badge: string
  iconVariant: ObjectVariant
  iconColor: SortColor
  drawCount: number
  baskets: BasketConfig[]
  itemPool: Omit<GameObjectItem, 'sorted'>[]
}

export interface SessionSummary {
  activityName: string
  levelTitle: string
  levelIndex: number
  totalLevels: number
  totalObjects: number
  correctCount: number
  attemptCount: number
  bestStreak: number
  status: 'completed' | 'in_progress'
}
