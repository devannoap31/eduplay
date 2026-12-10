export type GameState =
  | 'welcome'
  | 'tutorial'
  | 'learning'
  | 'playing'
  | 'checking'
  | 'correct'
  | 'retry'
  | 'completed'

export type GameMode = 'color' | 'shape' | 'shadow' | 'habitat' | 'addition'

export type ColorCountOption = 4 | 6

export type AdditionRangeOption = '1-5' | '1-10'

export type SortColor =
  | 'red'
  | 'yellow'
  | 'blue'
  | 'green'
  | 'orange'
  | 'purple'
  | 'pink'
  | 'brown'

export type ShapeKind = 'circle' | 'triangle' | 'square' | 'star'

export type CategoryKind = 'fruit' | 'animal' | 'school'

export type HabitatKind = 'sea' | 'land' | 'sky'

export type ObjectVariant =
  | 'ball'
  | 'cup'
  | 'bag'
  | 'shoes'
  | 'apple'
  | 'banana'
  | 'strawberry'
  | 'cherry'
  | 'lemon'
  | 'pineapple'
  | 'blueberry'
  | 'avocado'
  | 'mango'
  | 'mangosteen'
  | 'plum'
  | 'star'
  | 'starfish'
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
  | 'flower'
  | 'candy'
  | 'cookie'
  | 'bear'
  | 'octopus'
  | 'ship'
  | 'car'
  | 'cat'
  | 'plane'
  | 'bird'
  | 'balloon'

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
  habitat?: HabitatKind
  variant: ObjectVariant
  imageSrc?: string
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
  habitatKind?: HabitatKind
  shadowImageSrc?: string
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
  iconImageSrc?: string
  minDrawCount?: number
  drawCount: number
  baskets: BasketConfig[]
  itemPool: Omit<GameObjectItem, 'sorted'>[]
}

export interface AdditionQuestion {
  id: string
  leftCount: number
  rightCount: number
  answer: number
  choices: number[]
  fruitName: string
  fruitVariant: ObjectVariant
  fruitColor: SortColor
  fruitImageSrc: string
  displaySentence: string
  spokenQuestion: string
  spokenCorrect: string
  praiseLabel: string
  hint: string
  answered: boolean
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
