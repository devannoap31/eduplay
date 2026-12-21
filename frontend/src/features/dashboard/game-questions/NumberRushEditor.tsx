import React from 'react';
import { GameEditorPlaceholder } from './GameEditorPlaceholder';

export const NumberRushEditor: React.FC = () => (
  <GameEditorPlaceholder
    slug="number-rush"
    title="Number Rush"
    description="Atur rentang angka, jenis soal matematika, dan kecepatan wave untuk akun ini."
    componentPath="features/dashboard/game-questions/NumberRushEditor.tsx"
  />
);
