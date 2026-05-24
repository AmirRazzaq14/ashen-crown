
import React, { useEffect, useState, useRef } from 'react';
import { useGame } from '../store/GameContext';
import { GRID_SIZE, CLASS_DATA, BIOME_DATA, BESTIARY } from '../constants';
import { isAdjacent } from '../services/gameLogic';
import { PlayerClass, Player, BiomeType } from '../types';
import DiceRoller from './DiceRoller';
import CreatureArt, { ItemArt, BiomeBackdrop } from './CreatureArt';
import { motion, AnimatePresence } from 'framer-motion';

const MagicalSeal: React.FC<{ color: string }> = ({ color }) => (
  <motion.div 
    className="absolute inset-0 w-[240%] h-[240%] -left-[70%] -top-[70%] pointer-events-none opacity-40 mix-blend-screen"
    initial={{ rotate: 0, opacity: 0 }}
    animate={{ rotate: 360, opacity: 0.4 }}
    exit={{ opacity: 0 }}
    transition={{ rotate: { duration: 15, repeat: Infinity, ease: "linear" }, opacity: { duration: 0.8 } }}
  >
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_8px_var(--glow-color)]" style={{ "--glow-color": color } as any}>
      <circle cx="50" cy="50" r="48" fill="none" stroke={color} strokeWidth="0.5" strokeDasharray="3 1" />
      <path d="M50 5 L93.3 80 L6.7 80 Z" fill="none" stroke={color} strokeWidth="0.4" />
      <path d="M50 95 L93.3 20 L6.7 20 Z" fill="none" stroke={color} strokeWidth="0.4" />
      <circle cx="50" cy="50" r="28" fill="none" stroke={color} strokeWidth="1" opacity="0.6" />
      <path d="M20 50 L80 50 M50 20 L50 80" fill="none" stroke={color} strokeWidth="0.2" strokeDasharray="1 1" />
    </svg>
  </motion.div>
);

const CharacterPortrait: React.FC<{ player: Player, active: boolean }> = ({ player, active }) => {
  const data = CLASS_DATA[player.class!];
  const [isFlashing, setIsFlashing] = useState(false);
  const prevHp = useRef(player.hp);

  useEffect(() => {
    if (player.hp < prevHp.current) {
      setIsFlashing(true);
      setTimeout(() => setIsFlashing(false), 200);
    }
    prevHp.current = player.hp;
  }, [player.hp]);

  return (
    <motion.div 
      layoutId={`token-${player.id}`}
      initial={false}
      animate={{ 
        y: active ? [0, -8, 0] : 0,
      }}
      transition={{ 
        y: active ? { duration: 2.5, repeat: Infinity, ease: "easeInOut" } : {},
        layout: { type: "spring", stiffness: 350, damping: 25 }
      }}
      className="relative w-16 h-16 flex items-center justify-center z-40"
    >
      <AnimatePresence>
        {active && (
          <>
            <MagicalSeal color={data.color} />
            {/* Surrounding Glow on Grid */}
            <motion.div 
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 2.5, opacity: 0.2 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute inset-0 bg-cyan-400 blur-[40px] rounded-full pointer-events-none -z-10"
            />
          </>
        )}
      </AnimatePresence>

      {/* Weighted Shadow */}
      <div className="absolute -bottom-3 w-12 h-4 bg-black/80 blur-xl rounded-full" />

      {/* Hammered Iron Token */}
      <div 
        className={`
          relative w-14 h-14 rounded-full hammered-iron border-[5px] token-3d overflow-hidden transition-all duration-500
          ${active ? 'border-[#fbbf24] scale-110' : 'border-[#4b5563]'}
        `}
      >
        <img 
          src={data.portraitUrl} 
          alt={player.class!} 
          className={`
            w-full h-full object-cover grimdark-filter transition-all duration-300
            ${isFlashing ? 'white-flash' : ''}
          `}
        />
        {/* Inset ring for depth */}
        <div className="absolute inset-0 shadow-[inset_0_5px_10px_rgba(0,0,0,0.8)] pointer-events-none" />
      </div>
    </motion.div>
  );
};

// Picks a stable, biome-themed creature for a grid cell so the token previews
// the kind of horror the party will face there.
const cellEnemyArt = (biome: BiomeType, idx: number, isBoss: boolean) => {
  const table = BESTIARY[biome] ?? BESTIARY[BiomeType.DARK_FOREST];
  return isBoss ? table.boss.art : table.common[idx % table.common.length].art;
};

const EnemyToken: React.FC<{ art: string, isBoss: boolean, isAdjacentToPlayer: boolean }> = ({ art, isBoss, isAdjacentToPlayer }) => {
  return (
    <motion.div
      animate={isAdjacentToPlayer ? {
        x: [0, -2, 2, -2, 0],
        rotate: [0, -1, 1, -1, 0]
      } : {}}
      transition={{ repeat: Infinity, duration: 0.3 }}
      whileHover={{ scale: 1.25 }}
      className={`
        relative w-12 h-12 flex items-center justify-center transition-all duration-500
        ${isBoss ? 'w-16 h-16' : ''}
      `}
    >
      <div
        className={`
          absolute inset-0
          ${isBoss ? 'jagged-flaming shadow-[0_0_30px_#ff3300]' : 'jagged-obsidian shadow-[0_0_14px_rgba(0,0,0,0.9)]'}
        `}
      />
      <CreatureArt
        art={art}
        minimal
        className={`w-full h-full grimdark-filter ${isBoss ? 'jagged-flaming' : 'jagged-obsidian'}`}
      />
      <div className={`absolute inset-0 pointer-events-none ${isBoss ? 'jagged-flaming ring-2 ring-red-500/70' : 'jagged-obsidian ring-1 ring-slate-700/60'}`} />
    </motion.div>
  );
};

const GameGrid: React.FC = () => {
  const { map, players, currentTurn, movePlayer, biome } = useGame();
  
  const activePlayer = players[currentTurn];
  const biomeInfo = BIOME_DATA[biome];

  const getCellClasses = (idx: number) => {
    const cell = map[idx];
    const isPossibleMove = isAdjacent(activePlayer.position, idx) && cell.type !== 'wall';
    const isAssassinTeleport = activePlayer.class === PlayerClass.ASSASSIN && activePlayer.lastRoll === 20 && cell.revealed;
    
    let moveCost = cell.revealed ? 1 : 2;
    const canAfford = activePlayer.movementPoints >= moveCost;

    return {
        isTargetable: (isPossibleMove && canAfford) || isAssassinTeleport,
        cost: isAssassinTeleport ? 0 : moveCost
    };
  };

  return (
    <div className="flex-1 h-full flex flex-col items-center justify-center bg-[#050507] relative p-8 overflow-hidden">
      <BiomeBackdrop
        variant={biomeInfo.backdrop}
        accent={biomeInfo.accent}
        className="absolute inset-0 w-full h-full opacity-70 transition-all duration-1000"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent to-[#050507]/60 pointer-events-none" />

      <div className="absolute inset-0 pointer-events-none mist-overlay mix-blend-screen" />

      {/* Header Info */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 flex flex-col items-center z-20">
        <div className="px-16 py-3 border border-slate-700/50 glass-panel shadow-[0_0_60px_rgba(0,0,0,0.9)]">
          <h3 className="font-cinzel text-3xl font-black text-slate-100 tracking-[0.5em] uppercase drop-shadow-[0_0_20px_rgba(255,255,255,0.4)]">
            {activePlayer.name}
          </h3>
          <p className="text-[12px] text-center text-slate-600 font-medieval uppercase tracking-[1em] mt-1">{biome}</p>
        </div>
      </div>

      <div 
        className="grid gap-[2px] bg-white/5 border-[2px] border-white/10 p-[4px] shadow-[0_0_150px_rgba(0,0,0,1)] relative z-10"
        style={{ 
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          width: 'min(78vh, 100%)',
          aspectRatio: '1 / 1'
        }}
      >
        {map.map((cell, idx) => {
          const playersHere = players.filter(p => p.position === idx);
          const { isTargetable, cost } = getCellClasses(idx);
          const isCombat = cell.type === 'combat' || cell.type === 'boss';
          const anyPlayerAdjacent = players.some(p => isAdjacent(p.position, idx));
          
          return (
            <div
              key={idx}
              onClick={() => isTargetable && movePlayer(idx)}
              className={`
                relative flex items-center justify-center transition-all duration-700 overflow-hidden
                ${cell.isVisible ? 'bg-white/[0.03]' : 'bg-black/90'}
                ${isTargetable ? 'cursor-pointer group/cell' : ''}
                border-[0.5px] border-white/5
              `}
            >
              {cell.isVisible && (
                <div
                  className="absolute inset-0 pointer-events-none opacity-20 transition-opacity duration-1000"
                  style={{ background: `radial-gradient(circle at 50% 40%, ${biomeInfo.accent}, transparent 70%)` }}
                />
              )}

              {!cell.isVisible && (
                <div className="absolute inset-0 z-20 bg-indigo-950/20 backdrop-blur-[3px] pointer-events-none" />
              )}

              {/* Content rendering */}
              <div className={`animate-fade-in flex flex-col items-center justify-center w-full h-full relative z-30 transition-all duration-500 ${!cell.isVisible ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}`}>
                  {cell.revealed && isCombat && (
                    <EnemyToken art={cellEnemyArt(biome, idx, cell.type === 'boss')} isBoss={cell.type === 'boss'} isAdjacentToPlayer={anyPlayerAdjacent} />
                  )}
                  {cell.revealed && cell.type === 'npc' && (
                    <motion.div
                      animate={{ y: [0, -3, 0] }}
                      transition={{ repeat: Infinity, duration: 3 }}
                      className="w-11 h-11 border-2 border-cyan-900/70 shadow-[0_0_20px_rgba(6,182,212,0.5)] overflow-hidden rounded-full"
                    >
                      <CreatureArt art="seer" minimal className="w-full h-full" />
                    </motion.div>
                  )}
                  {cell.revealed && cell.type === 'loot' && (
                    <motion.div whileHover={{ scale: 1.3, rotate: 5 }} className="w-10 h-10 border border-amber-900/50 shadow-[0_0_15px_rgba(234,179,8,0.4)] overflow-hidden rounded-sm bg-black/40">
                      <ItemArt art="eclipse" className="w-full h-full" />
                    </motion.div>
                  )}
              </div>

              {/* Player War-Tokens */}
              <div className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none">
                <AnimatePresence>
                    {playersHere.map((p, pIdx) => (
                      <motion.div 
                        key={p.id}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: [1.4, 1], opacity: 1 }} // Slam impact effect on entry
                        transition={{ duration: 0.3, type: "spring", stiffness: 400 }}
                        className="absolute"
                        style={{ 
                          transform: playersHere.length > 1 ? `translate(${(pIdx - 0.5) * 22}px, ${(pIdx - 0.5) * 22}px)` : 'none'
                        }}
                      >
                        <CharacterPortrait player={p} active={p.id === currentTurn} />
                      </motion.div>
                    ))}
                </AnimatePresence>
              </div>

              {/* Move Indicator */}
              {isTargetable && (
                 <div 
                    className="absolute inset-0 border-2 border-dashed z-50 flex items-center justify-center opacity-0 group-hover/cell:opacity-100 transition-opacity bg-white/10"
                    style={{ borderColor: CLASS_DATA[activePlayer.class!].color }}
                 >
                    <span className="text-[14px] font-black text-white bg-black/95 px-3 py-1 rounded-sm shadow-2xl tracking-tighter ring-1 ring-white/10">
                      -{cost} MP
                    </span>
                 </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-2 z-20">
        <DiceRoller />
      </div>
    </div>
  );
};

export default GameGrid;
