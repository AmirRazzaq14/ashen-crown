
import React from 'react';
import { useGame } from '../store/GameContext';

const GameOver: React.FC = () => {
  const { players, resetGame, victory } = useGame();
  const won = victory && players.some(p => p.hp > 0);

  return (
    <div className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center p-8 animate-fade-in">
      <h1 className={`text-8xl font-cinzel mb-8 tracking-[0.5em] uppercase ${won ? 'text-amber-400 drop-shadow-[0_0_40px_rgba(251,191,36,0.5)]' : 'text-red-900'}`}>
        {won ? 'CONQUEROR' : 'YOU DIED'}
      </h1>
      <p className="text-slate-500 font-medieval text-xl mb-16 text-center max-w-xl">
        {won
          ? "The Ashen King falls and his crown is yours. The shadows recoil... but the darkness never truly sleeps."
          : "The Ashen Crown claims another group of foolish souls. Your names will be forgotten by the morning mist."}
      </p>
      <button 
        onClick={resetGame}
        className="px-16 py-4 border-2 border-slate-700 hover:border-white transition-all font-cinzel tracking-widest text-slate-500 hover:text-white"
      >
        RE-ENTER THE ABYSS
      </button>
    </div>
  );
};

export default GameOver;