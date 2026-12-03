import { getAssetUrl, getGameAssetUrl } from '@/utils/asset.util';
import type { BubbleColor } from './types';

export const NUMBER_RUSH_ASSETS = {
  background: getGameAssetUrl('kindergarten', 'number-rush', 'bg_underwater_4k.webp'),
  oceanSurface: getGameAssetUrl('kindergarten', 'number-rush', 'Cartoon_ocean_surface_layer.png'),
  ship: getGameAssetUrl('kindergarten', 'number-rush', 'ship.png'),
  shipCannon: getGameAssetUrl('kindergarten', 'number-rush', 'ship_cannon.png'),
  projectile: getGameAssetUrl('kindergarten', 'number-rush', 'Glowing_blue_projectile.png'),
  bubbles: {
    blue: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_blue.png'),
    green: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_green.png'),
    pink: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_pink.png'),
    purple: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_purple.png'),
    yellow: getGameAssetUrl('kindergarten', 'number-rush', 'bubble_yellow.png'),
  } satisfies Record<BubbleColor, string>,
  popFrames: [
    getGameAssetUrl('kindergarten', 'number-rush', 'bubble_pop_1.png'),
    getGameAssetUrl('kindergarten', 'number-rush', 'bubble_pop_2.png'),
    getGameAssetUrl('kindergarten', 'number-rush', 'bubble_pop_3.png'),
    getGameAssetUrl('kindergarten', 'number-rush', 'bubble_pop_4.png'),
  ] as const,
} as const;

export const EDUPLAY_UI_ICONS = {
  back: getAssetUrl('icons/btn-back.svg'),
  close: getAssetUrl('icons/btn-close.svg'),
  home: getAssetUrl('icons/btn-home.svg'),
  music: getAssetUrl('icons/btn-music.svg'),
  playBubble: getAssetUrl('icons/btn-play.svg'),
  previous: getAssetUrl('icons/btn-previous.svg'),
  settings: getAssetUrl('icons/btn-settings.svg'),
  soundOff: getAssetUrl('icons/btn-sound-off.svg'),
  soundOn: getAssetUrl('icons/btn-sound-on.svg'),
  frameNext: getAssetUrl('icons/frame-next.svg'),
  framePlay: getAssetUrl('icons/frame-play.svg'),
  playGlyph: getAssetUrl('icons/play.svg'),
} as const;

export const BUBBLE_COLORS: readonly BubbleColor[] = [
  'blue',
  'green',
  'pink',
  'purple',
  'yellow',
];
