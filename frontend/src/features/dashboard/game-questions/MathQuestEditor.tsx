import React from 'react';
import { GameEditorPlaceholder } from './GameEditorPlaceholder';

export const MathQuestEditor: React.FC = () => (
  <GameEditorPlaceholder
    slug="mathquest"
    title="MathQuest 3D"
    description="Atur bank soal dan tingkat kesulitan petualangan MathQuest 3D untuk akun ini."
    componentPath="features/dashboard/game-questions/MathQuestEditor.tsx"
  />
);
