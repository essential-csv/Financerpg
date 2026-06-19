/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useGame, getPetInfo } from '../context/GameContext';
import { Heart, Sparkles, AlertCircle, Dumbbell } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PetWidget() {
  const { profile, quests, addTransaction } = useGame();
  const pet = getPetInfo(profile.level);
  
  const [lastPetted, setLastPetted] = useState<string | null>(null);
  const [petActionCount, setPetActionCount] = useState(0);
  const [floatingTexts, setFloatingTexts] = useState<{ id: string; text: string; x: number; y: number }[]>([]);

  // Calculate pet happiness based on whether user has completed weekly/monthly quests, or has positive streak
  const activeWeeklyQuest = quests.find(q => q.id === 'q_weekly');
  const activeMonthlyQuest = quests.find(q => q.id === 'q_monthly');
  
  let happiness = 100;
  let statusMessage = 'Чувствует себя превосходно!';
  let expressionEmoji = '😊';

  if (profile.streakDays > 3) {
    happiness = 100;
    statusMessage = 'Без ума от ваших сбережений! Кажется, он танцует!';
    expressionEmoji = '🔥';
  } else if (activeWeeklyQuest?.status === 'completed' || activeMonthlyQuest?.status === 'completed') {
    happiness = 100;
    statusMessage = 'Сыт и счастлив благодаря выполненным квестам!';
    expressionEmoji = '🥰';
  } else if (profile.streakDays === 0) {
    happiness = 60;
    statusMessage = 'Немного скучает. Сделайте "Анти-трату" сегодня!';
    expressionEmoji = '🥺';
  } else if (activeMonthlyQuest && activeMonthlyQuest.currentAmount / activeMonthlyQuest.targetAmount < 0.1) {
    happiness = 75;
    statusMessage = 'Ждет новых сбережений. Накормите его финансовой целью.';
    expressionEmoji = '🧐';
  }

  // Pet action triggers interactive visual effects
  const handlePetAction = (e: React.MouseEvent<HTMLButtonElement>, actionType: 'feed' | 'pet' | 'train') => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.random() * 80 + 10; // offset inside percent
    const y = -20;
    
    let textAndRewards = '+10 Счастья! ❤️';
    if (actionType === 'feed') textAndRewards = 'Ам-ням! 🥯';
    if (actionType === 'train') textAndRewards = 'Прокачка! ⚡';

    const newId = Math.random().toString();
    setFloatingTexts(p => [...p, { id: newId, text: textAndRewards, x, y }]);
    setPetActionCount(prev => prev + 1);

    setTimeout(() => {
      setFloatingTexts(p => p.filter(item => item.id !== newId));
    }, 1500);
  };

  return (
    <div 
      className="cyber-card rounded-2xl p-5 relative overflow-hidden flex flex-col items-center shadow-lg"
      id="cyber-pet-widget"
    >
      <div className="absolute top-2.5 right-2.5 flex space-x-1.5 z-10">
        <span className="text-[10px] font-mono bg-purple-950/80 border border-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full font-bold">
          STG_LVL.{profile.level}
        </span>
      </div>

      {/* Cyberpunk Grid Accent - Styled with Vibrant Palette Theme (Purple/Pink/Sky colors) */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-sky-450" />

      {/* Pet Header */}
      <div className="w-full text-left mb-3">
        <h3 className="text-xs font-mono text-purple-400 tracking-widest uppercase font-black">ФИНАНСОВЫЙ ПРАЙМ-СПУТНИК</h3>
        <p className="text-lg font-bold text-zinc-100 flex items-center space-x-2">
          <span>{pet.name}</span>
          <span className="text-xs font-normal text-purple-450 font-mono">({pet.stage})</span>
        </p>
      </div>

      {/* Main Avatar Canvas Area */}
      <div className="h-44 w-full flex items-center justify-center relative mb-3 bg-zinc-950 rounded-xl border border-zinc-900 overflow-hidden">
        {/* Radar grids */}
        <div className="absolute inset-0 bg-[radial-gradient(#27272a_1px,transparent_1px)] bg-[size:16px_16px] opacity-40" />
        <div className="absolute w-28 h-28 border border-purple-500/10 rounded-full animate-ping" style={{ animationDuration: '4s' }} />
        <div className="absolute w-36 h-36 border border-pink-500/10 rounded-full" />

        {/* Animated Emoji Avatar */}
        <motion.div
          animate={{
            y: [0, -10, 0],
            scale: [1, 1.05, 1],
            rotate: [0, -2, 2, 0],
          }}
          transition={{
            repeat: Infinity,
            duration: 3.5,
            ease: 'easeInOut',
          }}
          className="text-7xl cursor-pointer relative select-none filter drop-shadow-[0_0_15px_rgba(168,85,247,0.5)] hover:scale-110 transition duration-300 active:scale-95"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            handlePetAction(e, 'pet');
          }}
        >
          {pet.emoji}
        </motion.div>

        {/* Floating Combat / Love Particles */}
        <AnimatePresence>
          {floatingTexts.map(f => (
            <motion.div
              key={f.id}
              initial={{ y: 20, opacity: 0, scale: 0.8 }}
              animate={{ y: -60, opacity: 1, scale: 1.1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              style={{ left: `${f.x}%` }}
              className="absolute font-mono text-xs font-bold bg-zinc-950 border border-pink-500/30 text-pink-450 px-2 py-1 rounded shadow-lg pointer-events-none z-20"
            >
              {f.text}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Quick mood pill */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex justify-between items-center text-[11px] font-mono text-zinc-400 bg-zinc-900/90 px-2.5 py-1 rounded-md border border-zinc-850 backdrop-blur-sm">
          <span className="flex items-center space-x-1">
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span className="text-rose-400 font-bold">{happiness}%</span>
          </span>
          <span className="text-purple-400 font-bold text-right truncate max-w-[140px]">{statusMessage}</span>
        </div>
      </div>

      {/* Pet Description Info */}
      <p className="text-xs text-zinc-400 text-center italic px-3 leading-normal">
        «{pet.description}»
      </p>
      
      <p className="text-[10px] text-zinc-500 font-mono text-center mt-3 uppercase tracking-wider">
        Кликните по питомцу, чтобы погладить ✨
      </p>
    </div>
  );
}
