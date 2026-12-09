import React from 'react';
import { StandaloneGameFrame } from '../components/StandaloneGameFrame';

export const MonsterTavernGame: React.FC = () => {
  return (
    <StandaloneGameFrame
      title="Kedai Pantai Ceria"
      src="/standalone/monster-tavern/index.html"
    />
  );
};
