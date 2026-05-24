
import React, { useState } from 'react';
import { useGame } from '../store/GameContext';
import { PlayerClass } from '../types';
import { CLASS_DATA } from '../constants';
import { BiomeBackdrop } from './CreatureArt';
import { motion, AnimatePresence } from 'framer-motion';

const ClassSelection: React.FC = () => {
  const { players, selectClass, startGame } = useGame();
  const [activeSelector, setActiveSelector] = useState(0);
  const [isStarted, setIsStarted] = useState(false);

  const classes = Object.values(PlayerClass);
  const allSelected = players.every(p => p.class !== null);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#050507] p-8 relative overflow-hidden">
      {/* Dynamic Background */}
      <BiomeBackdrop variant="castle" accent="#7f1d1d" className="absolute inset-0 w-full h-full opacity-40 scale-110" />
      <div className="absolute inset-0 mist-overlay mix-blend-screen opacity-60 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent to-[#050507]" />

      <AnimatePresence mode="wait">
        {!isStarted ? (
          <motion.div 
            key="splash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1, filter: "blur(20px)" }}
            transition={{ duration: 1 }}
            className="flex flex-col items-center justify-center relative z-20"
          >
            <motion.h1 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="text-[10rem] font-cinzel text-red-900 tracking-[0.3em] uppercase font-black drop-shadow-[0_0_50px_rgba(185,28,28,0.6)] text-center leading-none select-none"
            >
              ASHEN<br/>CROWN
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-slate-500 font-medieval text-2xl mt-8 tracking-[1em] uppercase opacity-40 mb-16"
            >
              The Void Awaits
            </motion.p>
            
            <motion.button
              whileHover={{ scale: 1.1, letterSpacing: "1.2em", color: "#fff" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsStarted(true)}
              className="px-20 py-6 border-2 border-red-900/50 text-red-700 font-cinzel text-3xl tracking-[1em] uppercase hover:bg-red-900/10 transition-all duration-500 shadow-[0_0_30px_rgba(185,28,28,0.2)]"
            >
              PLAY
            </motion.button>
          </motion.div>
        ) : (
          <motion.div 
            key="selection"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="w-full flex flex-col items-center"
          >
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-16 relative z-10"
            >
              <h1 className="text-6xl font-cinzel text-red-900 tracking-[0.2em] uppercase font-black drop-shadow-[0_0_20px_rgba(185,28,28,0.4)]">ASHEN CROWN</h1>
              <p className="text-slate-500 font-medieval text-sm mt-2 tracking-widest uppercase opacity-60">Assemble your party of lost souls</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 w-full max-w-[1400px] relative z-10 px-4">
              {players.map((player, idx) => {
                const stats = player.class ? CLASS_DATA[player.class] : null;
                const isActive = activeSelector === idx;

                return (
                  <motion.div 
                    key={player.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className={`flex flex-col gap-4 transition-all duration-500 ${isActive ? 'scale-105' : 'opacity-40 grayscale blur-[1px] hover:opacity-60 hover:grayscale-0'}`}
                    onClick={() => setActiveSelector(idx)}
                  >
                    <div className={`
                      relative h-[550px] hero-card rounded-2xl border-2 transition-all duration-700 group cursor-pointer
                      ${stats ? 'border-red-900/50 shadow-[0_0_40px_rgba(0,0,0,1)]' : 'border-white/5 bg-white/5'}
                    `}>
                      <AnimatePresence mode="wait">
                        {stats ? (
                          <motion.img
                            key={player.class}
                            initial={{ opacity: 0, scale: 1.1 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            src={stats.portraitUrl}
                            alt={player.class!}
                            className="absolute inset-0 w-full h-full object-cover grimdark-filter"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center opacity-10">
                            <span className="text-9xl font-cinzel font-black">?</span>
                          </div>
                        )}
                      </AnimatePresence>

                      {/* Info Overlay */}
                      <div className="absolute bottom-0 left-0 right-0 p-6 z-20">
                        <h3 className="text-xs font-cinzel text-slate-500 tracking-[0.4em] uppercase mb-1">{player.name}</h3>
                        <h2 className="text-3xl font-cinzel font-black text-white tracking-widest uppercase mb-4" style={{ color: stats?.color }}>
                          {player.class || 'SELECT CLASS'}
                        </h2>
                        
                        {stats && (
                          <p className="text-[10px] text-slate-400 font-medieval leading-relaxed uppercase tracking-widest opacity-80 h-12 overflow-hidden">
                            {stats.description}
                          </p>
                        )}

                        <div className="grid grid-cols-2 gap-2 mt-6">
                          {classes.map(cls => {
                            const isAvailable = !players.some((p, pIdx) => p.class === cls && pIdx !== idx);
                            const isThisSelected = player.class === cls;
                            return (
                              <button
                                key={cls}
                                disabled={!isAvailable}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  selectClass(idx, cls);
                                }}
                                className={`
                                  py-2 text-[8px] border transition-all uppercase font-black tracking-tighter rounded
                                  ${isThisSelected ? 'bg-white text-black border-white' : 'border-white/10 text-white/40 hover:border-white/40 hover:text-white'}
                                  ${!isAvailable && !isThisSelected ? 'opacity-5 cursor-not-allowed' : ''}
                                `}
                              >
                                {cls}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={startGame}
              disabled={!allSelected}
              className={`mt-16 px-16 py-5 text-2xl font-cinzel tracking-[0.5em] border-2 transition-all relative z-10 overflow-hidden group
                ${allSelected 
                  ? 'border-red-900 text-red-700 cursor-pointer shadow-[0_0_50px_rgba(185,28,28,0.3)]' 
                  : 'border-white/5 text-white/5 cursor-not-allowed'}
              `}
            >
              <span className="relative z-10">DESCEND INTO DARKNESS</span>
              <div className="absolute inset-0 bg-red-950/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ClassSelection;
