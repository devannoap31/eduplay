import React from 'react';
import { StandaloneGameFrame } from '../components/StandaloneGameFrame';

export const MathQuestGame: React.FC = () => {
  return (
    <StandaloneGameFrame
      title="MathQuest: Armada Samudra 3D"
      src="/standalone/mathquest/index.html"
    />
  );
};
