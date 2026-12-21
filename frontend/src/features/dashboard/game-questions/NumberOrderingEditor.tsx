import React from 'react';
import { GameEditorPlaceholder } from './GameEditorPlaceholder';

export const NumberOrderingEditor: React.FC = () => (
  <GameEditorPlaceholder
    slug="number-ordering"
    title="Susun Angka"
    description="Atur variasi soal mengurutkan angka dan melengkapi angka yang hilang untuk akun ini."
    componentPath="features/dashboard/game-questions/NumberOrderingEditor.tsx"
  />
);
