
import React from 'react';
import { useGame } from '../store/GameContext';
import { CLASS_DATA } from '../constants';
import { Rarity } from '../types';
import { ItemArt } from './CreatureArt';
import { motion } from 'framer-motion';

const PlayerSidebar: React.FC = () => {
  const { players, currentTurn, combatLog } = useGame();

  return (
    <div className="w-80 h-full bg-indigo-950/20 backdrop-blur-3xl border-r border-white/5 flex flex-col p-5 gap-4 z-30 shadow-[20px_0_50px_rgba(0,0,0,0.8)]">
      <h2 className="text-4xl font-cinzel text-red-900 border-b border-red-950/30 pb-4 mb-4 tracking-[0.3em] uppercase font-black text-center drop-shadow-[0_0_15px_rgba(185,28,28,0.4)]">WARRIORS</h2>
      
      <div className="flex-1 space-y-5 overflow-y-auto custom-scrollbar pr-2">
        {players.map((player, idx) => {
          const stats = player.class ? CLASS_DATA[player.class] : null;
          const isActive = currentTurn === idx;
          const hpPercent = (player.hp / player.maxHp) * 100;

          return (
            <motion.div 
              key={player.id} 
              animate={{ 
                scale: isActive ? 1.05 : 1,
                opacity: isActive ? 1 : 0.6
              }}
              className={`
                p-5 rounded-2xl border transition-all duration-300 relative overflow-hidden
                ${isActive ? 'bg-indigo-900/10 shadow-[0_0_40px_rgba(0,0,0,1)] lightning-active' : 'bg-black/40 border-white/5'}
              `}
            >
              {/* Lightning Active Glow Overlay */}
              {isActive && (
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent pointer-events-none" />
              )}
              
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-cinzel font-bold text-slate-500 uppercase tracking-widest">{player.name}</span>
                <span className="text-sm font-cinzel font-black tracking-widest" style={{ color: stats?.color }}>{player.class?.toUpperCase()}</span>
              </div>
              
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-xl hammered-iron border-2 border-white/10 overflow-hidden shadow-2xl relative">
                  <img src={stats?.portraitUrl} alt={player.class!} className="w-full h-full object-cover grimdark-filter" />
                  <div className="absolute inset-0 shadow-[inset_0_0_10px_black] pointer-events-none" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between text-[10px] mb-2 font-cinzel font-black text-slate-400 uppercase tracking-widest">
                    <span>VIT</span>
                    <span>{Math.round(player.hp)}</span>
                  </div>
                  <div className="h-2.5 w-full bg-black/80 rounded-full border border-white/5 overflow-hidden p-[1px] shadow-inner">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${hpPercent}%` }}
                      className="h-full bg-gradient-to-r from-red-950 via-red-600 to-red-900 shadow-[0_0_15px_rgba(220,38,38,0.7)]" 
                    />
                  </div>
                </div>
              </div>

              {/* Status Info */}
              <div className="mt-5 grid grid-cols-2 gap-2">
                  <div className="flex flex-col bg-black/40 p-2 rounded border border-white/5">
                      <span className="text-[8px] text-slate-600 font-cinzel font-black uppercase tracking-widest">Might</span>
                      <span className="text-xl font-cinzel text-slate-200">{player.damage}</span>
                  </div>
                  <div className="flex flex-col bg-black/40 p-2 rounded border border-white/5">
                      <span className="text-[8px] text-slate-600 font-cinzel font-black uppercase tracking-widest">Armor</span>
                      <span className="text-xl font-cinzel text-slate-200">{player.defense}</span>
                  </div>
              </div>

              {/* Relics looted on the descent */}
              {player.inventory.length > 0 && (
                <div className="mt-3 flex items-center gap-2">
                  {player.inventory.map((item, i) => (
                    <div
                      key={i}
                      title={`${item.name} — ${item.description}`}
                      className={`w-9 h-9 rounded bg-black/50 border overflow-hidden shrink-0 ${item.rarity === Rarity.LEGENDARY ? 'border-amber-600/70 shadow-[0_0_10px_rgba(217,119,6,0.4)]' : 'border-white/10'}`}
                    >
                      <ItemArt art={item.art} className="w-full h-full" />
                    </div>
                  ))}
                </div>
              )}

              {isActive && (
                <div className="mt-4 text-[10px] text-center font-cinzel font-black text-amber-500/90 animate-pulse uppercase tracking-[0.5em]">
                   Soul Ascendant 
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="mt-auto p-5 bg-black/60 rounded-2xl border border-white/5 shadow-2xl">
        <h4 className="text-[10px] font-cinzel font-black text-slate-500 mb-3 uppercase tracking-[0.4em] border-b border-white/5 pb-2">Despair Manifest</h4>
        <div className="text-[12px] font-medieval text-slate-400 leading-relaxed space-y-2 h-48 overflow-y-auto custom-scrollbar pr-3">
          {combatLog.map((log, i) => (
            <motion.p 
                initial={{ opacity: 0, x: -10 }} 
                animate={{ opacity: 1, x: 0 }} 
                key={i} 
                className={`${i === 0 ? 'text-slate-100 font-bold border-l-2 border-red-800 pl-3' : 'text-slate-600'}`}
            >
                {log.toUpperCase()}
            </motion.p>
          ))}
          {combatLog.length === 0 && <p className="text-slate-800 italic text-center mt-12">THE VOID WHISPERS...</p>}
        </div>
      </div>
    </div>
  );
};

export default PlayerSidebar;
