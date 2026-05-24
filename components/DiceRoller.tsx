
import React from 'react';
import { useGame } from '../store/GameContext';
import { CLASS_DATA } from '../constants';

const DiceRoller: React.FC = () => {
  const { players, currentTurn, rollDice, endTurn } = useGame();
  const activePlayer = players[currentTurn];
  const classStats = activePlayer.class ? CLASS_DATA[activePlayer.class] : null;

  if (!classStats) return null;

  const canRoll = activePlayer.lastRoll === null && !activePlayer.isRolling;

  return (
    <div className="flex flex-col items-center gap-4 mt-8">
      <div className="relative group">
        {/* Magical Aura */}
        <div 
          className="absolute inset-0 rounded-xl blur-2xl opacity-40 transition-all duration-1000 group-hover:opacity-70"
          style={{ backgroundColor: classStats.color }}
        />
        
        <button
          disabled={!canRoll}
          onClick={rollDice}
          className={`
            relative w-24 h-24 bg-slate-900 border-2 rounded-xl flex items-center justify-center transition-all duration-300
            ${canRoll ? 'cursor-pointer hover:scale-105 active:scale-95' : 'cursor-default opacity-80'}
            ${activePlayer.isRolling ? 'animate-dice-shake' : ''}
          `}
          style={{ borderColor: classStats.color, boxShadow: `0 0 15px ${classStats.color}44` }}
        >
          {activePlayer.isRolling ? (
            <span className="text-4xl animate-pulse">🎲</span>
          ) : activePlayer.lastRoll ? (
            <div className="flex flex-col items-center">
              <span className="text-4xl font-cinzel font-bold" style={{ color: classStats.color }}>
                {activePlayer.lastRoll}
              </span>
              <span className="text-[10px] uppercase font-bold text-slate-500">Rolled</span>
            </div>
          ) : (
            <span className="text-slate-400 font-cinzel tracking-tighter uppercase text-xs">Tap D20</span>
          )}
        </button>
      </div>

      <div className="flex gap-4">
        {activePlayer.lastRoll !== null && (
            <button 
                onClick={endTurn}
                className="px-6 py-2 bg-red-950/20 border border-red-900/50 hover:bg-red-900/40 text-red-500 font-cinzel text-xs tracking-widest uppercase rounded transition-all"
            >
                End Turn
            </button>
        )}
      </div>

      {activePlayer.movementPoints > 0 && (
        <div className="text-xs font-medieval text-slate-400 mt-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: classStats.color }} />
            {activePlayer.movementPoints} MP Remaining
        </div>
      )}
    </div>
  );
};

export default DiceRoller;
