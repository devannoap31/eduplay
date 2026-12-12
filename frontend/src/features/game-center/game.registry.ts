import React, { lazy } from 'react';
import { GameDefinition } from '../../types';

const NumberOrderingGame = lazy(() =>
  import('./kindergarten/number-ordering/NumberOrderingGame').then((m) => ({
    default: m.NumberOrderingGame,
  })),
);
const PictureWordMatchGame = lazy(() =>
  import('./kindergarten/picture-word-match/PictureWordMatchGame').then((m) => ({
    default: m.PictureWordMatchGame,
  })),
);
const GuidedWritingGame = lazy(() =>
  import('./kindergarten/guided-writing/GuidedWritingGame').then((m) => ({
    default: m.GuidedWritingGame,
  })),
);
const SortItGame = lazy(() =>
  import('./kindergarten/sort-it/SortItGame').then((m) => ({
    default: m.SortItGame,
  })),
);
const NumberRushGame = lazy(() =>
  import('./kindergarten/number-rush/NumberRushGame').then((m) => ({
    default: m.NumberRushGame,
  })),
);
const MathQuestGame = lazy(() =>
  import('./standalone/MathQuestGame').then((m) => ({
    default: m.MathQuestGame,
  })),
);
const MonsterTavernGame = lazy(() =>
  import('./standalone/MonsterTavernGame').then((m) => ({
    default: m.MonsterTavernGame,
  })),
);

export interface RegisteredGame {
  definition: GameDefinition;
  component: React.ComponentType;
}

export const GAME_REGISTRY: Record<string, RegisteredGame> = {
  'number-ordering': {
    definition: {
      slug: 'number-ordering',
      title: 'Susun Angka',
      category: 'Matematika',
      stage: 'TK',
      description: 'Menyusun angka secara berurutan dan melengkapi angka yang hilang.',
      supportedModes: ['INDIVIDUAL', 'COOPERATIVE', 'TEAM_BATTLE'],
    },
    component: NumberOrderingGame,
  },
  'picture-word-match': {
    definition: {
      slug: 'picture-word-match',
      title: 'Pasangkan Gambar dan Kata',
      category: 'Bahasa Inggris',
      stage: 'TK',
      description: 'Mencocokkan gambar benda lucu dengan kosakata Bahasa Inggris.',
      supportedModes: ['INDIVIDUAL', 'COOPERATIVE', 'TEAM_BATTLE'],
    },
    component: PictureWordMatchGame,
  },
  'guided-writing': {
    definition: {
      slug: 'guided-writing',
      title: 'Belajar Menulis',
      category: 'Matematika & Arab',
      stage: 'TK',
      description: 'Berlatih menulis pola angka 1-10 dan huruf Arab dengan stylus/jari.',
      supportedModes: ['INDIVIDUAL', 'COOPERATIVE'],
    },
    component: GuidedWritingGame,
  },
  'sort-it': {
    definition: {
      slug: 'sort-it',
      title: 'Kelompokkan Benda',
      category: 'Matematika & Kategori',
      stage: 'TK',
      description: 'Mengelompokkan berbagai objek berdasarkan warna, bentuk, atau jenis.',
      supportedModes: ['INDIVIDUAL', 'COOPERATIVE', 'TEAM_BATTLE'],
    },
    component: SortItGame,
  },
  'number-rush': {
    definition: {
      slug: 'number-rush',
      title: 'Number Rush',
      category: 'Matematika',
      stage: 'TK',
      description: 'Menemukan dan menyentuh angka target dengan cepat sebelum waktu habis.',
      supportedModes: ['INDIVIDUAL', 'COOPERATIVE', 'TEAM_BATTLE'],
    },
    component: NumberRushGame,
  },
  mathquest: {
    definition: {
      slug: 'mathquest',
      title: 'MathQuest: Armada Samudra 3D',
      category: 'Matematika',
      stage: 'TK',
      description: 'Pimpin Armada Biru di lautan 3D, jawab soal matematika, dan taklukkan samudra.',
      supportedModes: ['INDIVIDUAL'],
    },
    component: MathQuestGame,
  },
  'monster-tavern': {
    definition: {
      slug: 'monster-tavern',
      title: 'Kedai Pantai Ceria',
      category: 'Matematika & Logika',
      stage: 'TK',
      description: 'Layani pelanggan di kedai tepi pantai sambil berhitung dan meracik pesanan.',
      supportedModes: ['INDIVIDUAL'],
    },
    component: MonsterTavernGame,
  },
};

export function getRegisteredGame(slug: string): RegisteredGame | undefined {
  return GAME_REGISTRY[slug];
}

export function getAllRegisteredGames(): RegisteredGame[] {
  return Object.values(GAME_REGISTRY);
}
