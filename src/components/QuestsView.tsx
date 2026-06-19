/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { QuestType, QuestStatus } from '../types';
import { 
  Sparkles, 
  Calendar, 
  Clock, 
  Coins, 
  Trophy, 
  RotateCw,
  Zap, 
  CheckCircle, 
  FileClock 
} from 'lucide-react';
import { motion } from 'motion/react';

export default function QuestsView() {
  const { quests, profile, regenerateQuests } = useGame();
  const [filterType, setFilterType] = useState<'all' | QuestType>('all');

  const filteredQuests = filterType === 'all' 
    ? quests 
    : quests.filter(q => q.type === filterType);

  // Helper to format remaining time human-readable
  const getRemainingTime = (expiresAtStr: string) => {
    const expireDate = new Date(expiresAtStr);
    const diffMs = expireDate.getTime() - Date.now();
    if (diffMs <= 0) return 'Истёк';
    
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHrs < 24) {
      if (diffHrs === 0) {
        const diffMins = Math.floor(diffMs / (1000 * 60));
        return `${diffMins} мин.`;
      }
      return `${diffHrs} ч.`;
    }
    const diffDays = Math.ceil(diffHrs / 24);
    return `${diffDays} дн.`;
  };

  return (
    <div className="space-y-6" id="quests-deck">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-[#0f172a]/80 border border-slate-800 rounded-2xl p-5 gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white font-mono tracking-tight flex items-center space-x-2">
            <Trophy className="w-5 h-5 text-yellow-400" />
            <span>ГИЛЬДИЯ КВЕСТОВ</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Выполняйте регулярные финансовые поручения для генерации XP персонажа и заработка золотых монет.
          </p>
        </div>

        <button
          onClick={regenerateQuests}
          className="bg-slate-900 hover:bg-slate-800 border border-slate-700/80 hover:border-cyan-500/30 text-xs font-mono font-bold text-cyan-400 py-2.5 px-4 rounded-xl flex items-center space-x-2 transition duration-200 active:scale-95"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>СБРОСИТЬ / ОБНОВИТЬ КВЕСТЫ</span>
        </button>
      </div>

      {/* Tabs navigation */}
      <div className="flex border-b border-slate-800/80 pb-2.5 space-x-2.5">
        {(['all', QuestType.DAILY, QuestType.WEEKLY, QuestType.MONTHLY] as const).map(tab => {
          const isActive = filterType === tab;
          let label = 'Все Квесты';
          if (tab === QuestType.DAILY) label = 'Ежедневные';
          if (tab === QuestType.WEEKLY) label = 'Еженедельные';
          if (tab === QuestType.MONTHLY) label = 'Ежемесячные';

          return (
            <button
              key={tab}
              onClick={() => setFilterType(tab)}
              className={`px-4 py-2 text-xs font-mono font-bold rounded-lg transition-all ${
                isActive 
                  ? 'bg-cyan-950/40 border border-cyan-500/50 text-cyan-400 shadow-sm' 
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Quests Dynamic list grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredQuests.length === 0 ? (
          <div className="col-span-1 md:col-span-2 py-16 text-center border border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center space-y-2">
            <FileClock className="w-10 h-10 text-slate-600" />
            <span className="text-sm font-bold text-slate-400">КВЕСТ ТАБЛИЦА ПУСТА</span>
            <p className="text-xs text-slate-500 max-w-xs">Нет доступных квестов по заданному фильтру. Обновите список выше.</p>
          </div>
        ) : (
          filteredQuests.map((q) => {
            const isCompleted = q.status === QuestStatus.COMPLETED;
            const isExpired = q.status === QuestStatus.EXPIRED;
            const ratio = q.targetAmount > 0 ? q.currentAmount / q.targetAmount : 0;
            const percent = Math.min(100, Math.round(ratio * 100));

            return (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`bg-slate-900/60 border rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden transition ${
                  isCompleted 
                    ? 'border-emerald-500/30 bg-emerald-950/5' 
                    : isExpired 
                      ? 'border-rose-950/40 opacity-60' 
                      : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Visual completion overlay accent stripe */}
                {isCompleted && (
                  <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl" />
                )}

                {/* Top header line of Quest Card */}
                <div className="flex justify-between items-start gap-3 mb-2">
                  <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase border ${
                    q.type === QuestType.DAILY 
                      ? 'bg-sky-950/50 border-sky-500/20 text-sky-400' 
                      : q.type === QuestType.WEEKLY 
                        ? 'bg-purple-950/50 border-purple-500/20 text-purple-400' 
                        : 'bg-amber-950/50 border-amber-500/20 text-amber-400'
                  }`}>
                    {q.type === QuestType.DAILY ? 'Ежедневный' : q.type === QuestType.WEEKLY ? 'Еженедельный' : 'Ежемесячный'}
                  </span>

                  <span className="text-[10px] font-mono text-slate-500 flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>ОСТАЛОСЬ: {getRemainingTime(q.expiresAt)}</span>
                  </span>
                </div>

                {/* Quest Description */}
                <div className="space-y-1 mb-4">
                  <h3 className="text-sm font-extrabold text-slate-100 flex items-center gap-1.5 leading-snug">
                    {isCompleted && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
                    <span className={isCompleted ? 'line-through text-slate-400' : ''}>{q.title}</span>
                  </h3>
                  <p className="text-xs text-slate-400 leading-normal">{q.description}</p>
                </div>

                {/* Progress Tracking Bar */}
                <div className="space-y-1.5 mb-5 mt-auto">
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>СБЕРЕЖЕНИЕ</span>
                    <span className="font-bold text-gray-200">
                      {q.currentAmount} / {q.targetAmount} {profile.currency}
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden p-[1px] border border-slate-800">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      className={`h-full rounded-full ${
                        isCompleted 
                          ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]' 
                          : 'bg-gradient-to-r from-cyan-500 to-purple-500'
                      }`}
                      transition={{ duration: 0.8 }}
                    />
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] font-mono font-bold ${isCompleted ? 'text-emerald-400' : 'text-cyan-400'}`}>
                      {percent}% ВЫПОЛНЕНО
                    </span>
                  </div>
                </div>

                {/* Bottom Line: Rewards Badge */}
                <div className="border-t border-slate-800/60 pt-3 flex justify-between items-center bg-slate-950/40 -mx-5 -mb-5 px-5 py-3 rounded-b-2xl">
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Награда:</span>
                  <div className="flex items-center space-x-3 text-xs font-mono font-bold">
                    <span className="text-cyan-400 flex items-center space-x-1">
                      <Zap className="w-3.5 h-3.5 fill-cyan-400 text-cyan-500" />
                      <span>+{q.rewardXp} XP</span>
                    </span>
                    <span className="text-amber-400 flex items-center space-x-1">
                      <Coins className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      <span>+{q.rewardGold} G</span>
                    </span>
                  </div>
                </div>

              </motion.div>
            );
          })
        )}
      </div>

      {/* Guild Guideline Tip */}
      <div className="bg-slate-950/60 border border-slate-800/40 rounded-xl p-4 text-xs text-slate-400 space-y-1">
        <span className="block font-mono font-bold text-purple-400 uppercase tracking-widest mb-1.5">ПРАВИЛА ГИЛЬДИИ:</span>
        <p>1. Ежедневные квесты сбрасываются каждые 24 часа. Спешите записать свои сборы!</p>
        <p>2. Каждая анти-трата (Skip & Save) засчитывается в прогресс всех активных квестов одновременно, увеличивая общую доходность вдвое.</p>
        <p>3. Вызовы автоматических квестов масштабируются вместе с вашими доходами. Чем больше герой зарабатывает, тем сильнее вызовы!</p>
      </div>

    </div>
  );
}
