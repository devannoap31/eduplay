import React from 'react';
import { GameEditorPlaceholder } from './GameEditorPlaceholder';

export const GuidedWritingEditor: React.FC = () => (
  <GameEditorPlaceholder
    slug="guided-writing"
    title="Belajar Menulis"
    description="Atur urutan atau daftar angka & huruf yang dilatihkan pada mode Belajar Menulis."
    componentPath="features/dashboard/game-questions/GuidedWritingEditor.tsx"
  />
);
