
import React, { useState, useEffect } from 'react';
import { useGame } from '../store/GameContext';
import { CLASS_DATA } from '../constants';
import CreatureArt from './CreatureArt';

const CombatView: React.FC = () => {
  const { activeEnemy, players, combatActivePlayerIdx, performCombatAction, combatLog, damageNumbers } = useGame();
  const [shake, setShake] = useState(false);
  const [isActing, setIsActing] = useState(false);

  if (!activeEnemy) return null;
  
  const activePlayer = players[combatActivePlayerIdx];
  const pStats = activePlayer.class ? CLASS_DATA[activePlayer.class] : null;

  const handleAction = async (type: 'attack' | 'skill') => {
    if (isActing) return;
    setIsActing(true);
    await performCombatAction(type);
    setIsActing(false);
  };

  useEffect(() => {
    if (damageNumbers.some(n => n.isCrit)) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  }, [damageNumbers]);

  return (
    <div className={`fixed inset-0 z-[100] bg-[#050507]/98 flex flex-col items-center justify-center p-8 transition-all duration-500 backdrop-blur-2xl ${shake ? 'animate-[shake_0.5s_ease-in-out]' : ''}`}>
      
      {/* Dynamic Background Circles */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div className="w-[80vh] h-[80vh] border-[1px] border-slate-800/30 rounded-full animate-[spin_60s_linear_infinite]" />
      </div>

      {/* Damage Numbers Container */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {damageNumbers.map(n => (
          <div
            key={n.id}
            className={`absolute font-cinzel font-black transition-all duration-1000
              ${n.isCrit ? 'text-6xl text-red-500 scale-125' : 'text-4xl text-white'}
              ${n.type === 'player' ? 'left-[25%]' : 'left-[75%]'}
            `}
            style={{ 
              top: `${n.y}%`, 
              left: `${n.x}%`,
              animation: 'floatUpPhys 1.5s cubic-bezier(0.23, 1, 0.32, 1) forwards'
            }}
          >
            {n.value}{n.isCrit ? '!' : ''}
          </div>
        ))}
      </div>

      <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-24 items-center z-10">
        
        {/* Party Side */}
        <div className="flex flex-col items-center gap-12 relative">
          <div className="absolute -top-16 text-slate-500 font-cinzel text-xs tracking-[0.8em] animate-pulse uppercase">
            ACTIVE SOUL: {activePlayer.name}
          </div>
          
          <div className="relative group">
              <div className="absolute inset-0 rounded-full blur-3xl opacity-20" style={{ backgroundColor: pStats?.color }} />
              <img 
                src={pStats?.portraitUrl} 
                className="w-80 h-80 object-cover rounded-full border-4 shadow-2xl transition-transform group-hover:scale-105"
                style={{ borderColor: pStats?.color }}
                alt={activePlayer.name}
              />
          </div>

          <div className="w-full space-y-6">
            <div className="flex justify-between items-end border-b border-slate-800 pb-2">
               <h2 className="text-5xl font-cinzel text-slate-100 tracking-[0.2em]">{activePlayer.name.toUpperCase()}</h2>
               <span className="text-[10px] text-slate-500 font-medieval tracking-[0.5em]">Lvl {activePlayer.level}</span>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-[9px] font-bold text-red-600/60 uppercase tracking-widest">
                  <span>Vitality</span>
                  <span>{Math.round(activePlayer.hp)}</span>
                </div>
                <div className="w-full h-[3px] bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-red-600 transition-all duration-1000" style={{ width: `${(activePlayer.hp / activePlayer.maxHp) * 100}%` }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[9px] font-bold text-cyan-600/60 uppercase tracking-widest">
                  <span>Focus</span>
                  <span>{activePlayer.mana}</span>
                </div>
                <div className="w-full h-[3px] bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-600 transition-all duration-1000" style={{ width: `${(activePlayer.mana / activePlayer.maxMana) * 100}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 w-full">
            <button 
              disabled={isActing}
              onClick={() => handleAction('attack')}
              className="flex-1 py-5 border border-slate-800 hover:border-slate-500 bg-slate-950/40 font-cinzel tracking-[0.3em] transition-all text-[10px] text-slate-400 hover:text-white uppercase disabled:opacity-20"
            >
              [ Strike ]
            </button>
            <button 
              disabled={isActing || activePlayer.mana < (pStats?.skillCost || 0)}
              onClick={() => handleAction('skill')}
              className="flex-1 py-5 border border-cyan-950 bg-cyan-950/5 hover:bg-cyan-900/10 hover:border-cyan-500 text-cyan-700 hover:text-cyan-400 font-cinzel tracking-[0.3em] transition-all text-[10px] uppercase disabled:opacity-10 group relative"
            >
              [ {pStats?.skill} ]
            </button>
          </div>
        </div>

        {/* Adversary Side */}
        <div className="flex flex-col items-center gap-12">
           <div className="w-80 h-80 relative flex items-center justify-center group">
             <div className={`absolute inset-0 rounded-full blur-[100px] opacity-20 animate-pulse ${activeEnemy.isBoss ? 'bg-orange-700' : 'bg-red-900'}`} />
             <CreatureArt
                art={activeEnemy.art}
                className={`w-full h-full rounded-3xl border-4 shadow-[0_0_60px_rgba(0,0,0,1)] animate-[float_4s_ease-in-out_infinite] ${activeEnemy.isBoss ? 'border-orange-900' : 'border-red-950'}`}
             />
           </div>

          <div className="w-full space-y-8">
            <h2 className="text-6xl font-cinzel text-red-900 tracking-[0.4em] uppercase text-center drop-shadow-2xl">{activeEnemy.name}</h2>
            
            <div className="space-y-2">
              <div className="flex justify-between text-[9px] font-bold text-slate-600 uppercase tracking-widest">
                <span>Corruption Level</span>
                <span>{Math.round(activeEnemy.hp)} ESSENCE</span>
              </div>
              <div className="w-full h-[6px] bg-slate-950 rounded-full border border-slate-900 overflow-hidden shadow-2xl">
                <div className="h-full bg-gradient-to-r from-red-950 via-red-900 to-red-950 transition-all duration-1000 ease-in-out" style={{ width: `${(activeEnemy.hp / activeEnemy.maxHp) * 100}%` }} />
              </div>
            </div>
            
            <p className="text-center font-medieval text-slate-500 text-xs italic tracking-widest opacity-80 leading-loose">
              "{activeEnemy.description.toUpperCase()}"
            </p>
          </div>
        </div>

      </div>

      <style>{`
        @keyframes floatUpPhys {
          0% { transform: translateY(0) rotate(-10deg) scale(0.5); opacity: 0; }
          20% { opacity: 1; transform: translateY(-40px) rotate(5deg) scale(1.1); }
          100% { transform: translateY(-180px) rotate(-5deg) scale(1); opacity: 0; }
        }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-30px); } }
      `}</style>
    </div>
  );
};

export default CombatView;
