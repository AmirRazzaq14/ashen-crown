
import React from 'react';
import { GameProvider, useGame } from './store/GameContext';
import { GamePhase } from './types';
import ClassSelection from './components/ClassSelection';
import PlayerSidebar from './components/PlayerSidebar';
import GameGrid from './components/GameGrid';
import NPCModal from './components/NPCModal';
import CombatView from './components/CombatView';
import GameOver from './components/GameOver';

const GameContainer: React.FC = () => {
  const { phase } = useGame();

  if (phase === GamePhase.SELECTION) {
    return <ClassSelection />;
  }

  if (phase === GamePhase.GAME_OVER) {
    return <GameOver />;
  }

  return (
    <div className="flex h-screen w-full bg-[#0a0a0c] overflow-hidden relative">
      <PlayerSidebar />
      <GameGrid />
      <NPCModal />
      {phase === GamePhase.COMBAT && <CombatView />}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <GameProvider>
      <div className="antialiased text-slate-300">
        <GameContainer />
      </div>
    </GameProvider>
  );
};

export default App;
