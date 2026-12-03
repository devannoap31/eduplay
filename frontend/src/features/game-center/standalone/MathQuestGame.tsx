import React from 'react';
import { StandaloneGameFrame } from '../components/StandaloneGameFrame';

export const MathQuestGame: React.FC = () => {
  return (
    <StandaloneGameFrame
      title="MathQuest: Kingdom Siege"
      src="/standalone/mathquest/index.html"
    />
  );
};
