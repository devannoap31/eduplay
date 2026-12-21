import React from 'react';
import { GuidedWritingEditor } from './GuidedWritingEditor';
import { MathQuestEditor } from './MathQuestEditor';
import { MonsterTavernEditor } from './MonsterTavernEditor';
import { NumberOrderingEditor } from './NumberOrderingEditor';
import { NumberRushEditor } from './NumberRushEditor';
import { PictureWordMatchEditor } from './PictureWordMatchEditor';
import { SortItEditor } from './SortItEditor';

export interface GameQuestionEditorEntry {
  slug: string;
  title: string;
  component: React.ComponentType;
}

export const GAME_QUESTION_EDITORS: GameQuestionEditorEntry[] = [
  { slug: 'number-ordering', title: 'Susun Angka', component: NumberOrderingEditor },
  {
    slug: 'picture-word-match',
    title: 'Pasangkan Gambar & Kata',
    component: PictureWordMatchEditor,
  },
  { slug: 'guided-writing', title: 'Belajar Menulis', component: GuidedWritingEditor },
  { slug: 'sort-it', title: 'Kelompokkan Benda', component: SortItEditor },
  { slug: 'number-rush', title: 'Number Rush', component: NumberRushEditor },
  { slug: 'mathquest', title: 'MathQuest 3D', component: MathQuestEditor },
  { slug: 'monster-tavern', title: 'Kedai Pantai Ceria', component: MonsterTavernEditor },
];

export function getGameQuestionEditor(slug: string): GameQuestionEditorEntry | undefined {
  return GAME_QUESTION_EDITORS.find((item) => item.slug === slug);
}
