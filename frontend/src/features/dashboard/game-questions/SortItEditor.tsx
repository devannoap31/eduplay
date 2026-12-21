import React from 'react';
import { GameEditorPlaceholder } from './GameEditorPlaceholder';

export const SortItEditor: React.FC = () => (
  <GameEditorPlaceholder
    slug="sort-it"
    title="Kelompokkan Benda"
    description="Atur kategori, warna, bentuk, dan objek yang muncul pada permainan Kelompokkan Benda."
    componentPath="features/dashboard/game-questions/SortItEditor.tsx"
  />
);
