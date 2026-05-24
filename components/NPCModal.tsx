
import React, { useState, useEffect } from 'react';
import { useGame } from '../store/GameContext';
import CreatureArt from './CreatureArt';

const NPCModal: React.FC = () => {
  const { activeNPC, closeNPC, npcGift, npcBetrayal } = useGame();
  const [step, setStep] = useState(1);

  // Reset step when NPC changes
  useEffect(() => {
    setStep(1);
  }, [activeNPC?.id]);

  if (!activeNPC) return null;

  const handleNext = async () => {
    if (step === 1) {
      setStep(2);
    } else {
      if (activeNPC.isTraitor) {
        await npcBetrayal();
      } else {
        npcGift();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
      <div className="glass-panel max-w-2xl w-full p-8 rounded-2xl border-2 border-slate-700 shadow-2xl relative overflow-hidden animate-smoke">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-slate-500 to-transparent" />
        
        <div className="flex gap-8 items-start">
          <div className={`w-32 h-32 flex items-center justify-center rounded-full border-2 shadow-inner overflow-hidden transition-colors duration-500 ${activeNPC.isTraitor && step === 2 ? 'border-red-800 shadow-[0_0_25px_rgba(185,28,28,0.5)]' : 'border-slate-700'}`}>
            <CreatureArt art={activeNPC.art} className="w-full h-full" />
          </div>
          
          <div className="flex-1">
            <h3 className="font-cinzel text-3xl text-slate-200 mb-4 tracking-widest uppercase">{activeNPC.name}</h3>
            
            <div className="min-h-[100px]">
              {step === 1 && (
                <p className="font-medieval text-xl text-slate-300 leading-relaxed italic animate-fade-in">
                  "{activeNPC.greeting}"
                </p>
              )}
              {step === 2 && (
                <p className={`font-medieval text-xl leading-relaxed italic animate-fade-in ${activeNPC.isTraitor ? 'text-red-500' : 'text-cyan-400'}`}>
                  "{activeNPC.isTraitor ? activeNPC.betrayalLine : activeNPC.giftLine}"
                </p>
              )}
            </div>
            
            <div className="flex justify-end mt-8 gap-4">
              <button
                onClick={handleNext}
                className={`px-8 py-3 font-cinzel text-sm border transition-all tracking-widest rounded
                  ${step === 1 ? 'border-slate-500 hover:border-white text-white' : 
                    activeNPC.isTraitor ? 'border-red-900 bg-red-950/20 text-red-500 hover:bg-red-900 hover:text-white' : 
                    'border-cyan-900 bg-cyan-950/20 text-cyan-400 hover:bg-cyan-900 hover:text-white'
                  }`}
              >
                {step === 1 ? '[ CONTINUE ]' : activeNPC.isTraitor ? '[ FIGHT ]' : '[ ACCEPT ]'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NPCModal;
