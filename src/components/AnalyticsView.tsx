/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useGame } from '../context/GameContext';
import { TransactionType } from '../types';
import { 
  TrendingUp, 
  PieChart, 
  Activity, 
  Coins, 
  ShieldAlert, 
  Award,
  CircleDot
} from 'lucide-react';
import { motion } from 'motion/react';

export default function AnalyticsView() {
  const { transactions, profile, goals, quests } = useGame();

  // Basic stats math
  const deposits = transactions.filter(t => t.type === TransactionType.DEPOSIT);
  const antiSpends = transactions.filter(t => t.type === TransactionType.ANTI_SPEND);
  const antiSpendsCount = antiSpends.length;

  const totalDepositAmount = deposits.reduce((acc, curr) => acc + curr.amount, 0);
  const totalAntiSpendAmount = antiSpends.reduce((acc, curr) => acc + curr.amount, 0);
  
  const totalSavedSum = totalDepositAmount + totalAntiSpendAmount;
  const income = profile.monthlyIncome || 1; // avoid division by zero
  const savingsRate = Math.min(100, Math.round((totalSavedSum / income) * 100));

  // Boss fights stats
  const totalBosses = goals.length;
  const defeatedBosses = goals.filter(g => g.isBossDefeated).length;
  const bossDefeatedPercent = totalBosses > 0 ? Math.round((defeatedBosses / totalBosses) * 100) : 0;

  // Quests achievements stats
  const totalQuests = quests.length;
  const completedQuests = quests.filter(q => q.status === 'completed').length;
  const completedQuestsPercent = totalQuests > 0 ? Math.round((completedQuests / totalQuests) * 105) : 0;
  const completedPercentClamped = Math.min(100, completedQuestsPercent);

  // Pie chart variables
  const depositRatio = totalSavedSum > 0 ? totalDepositAmount / totalSavedSum : 0.5;
  const antiSpendRatio = totalSavedSum > 0 ? totalAntiSpendAmount / totalSavedSum : 0.5;

  const depositAngle = depositRatio * 360;
  // Express SVG arcs coordinates helper
  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    var angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  };

  const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
    var start = polarToCartesian(x, y, radius, endAngle);
    var end = polarToCartesian(x, y, radius, startAngle);
    var largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
    var d = [
        'M', start.x, start.y, 
        'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y
    ].join(' ');
    return d;       
  };

  return (
    <div className="space-y-6" id="analytics-deck">
      
      {/* Title block */}
      <div className="cyber-card rounded-2xl p-5 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-sky-450" />
        <h2 className="text-xl font-extrabold text-zinc-100 font-mono tracking-tight flex items-center space-x-2">
          <PieChart className="w-5 h-5 text-purple-400" />
          <span>ЭКОНОМИЧЕСКАЯ ИИ-ДИАГНОСТИКА</span>
        </h2>
        <p className="text-xs text-zinc-400 mt-1">
          Развернутый анализ вашей тактической экономии, активности на Арене Боссов и финансового здоровья.
        </p>
      </div>

      {/* CORE STATS BLOCKS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-zinc-950/40 border border-zinc-850 rounded-2xl p-4">
          <span className="block text-[10px] font-mono text-purple-450 uppercase tracking-widest font-black">НОРМА НАКОПЛЕНИЙ</span>
          <div className="flex justify-between items-baseline mt-2">
            <span className="text-2xl font-black text-zinc-100 font-mono">{savingsRate}%</span>
            <span className="text-[10px] text-zinc-500 font-mono">ОТ ДОХОДА</span>
          </div>
          <div className="w-full h-1.5 bg-zinc-950 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-purple-500" style={{ width: `${savingsRate}%` }} />
          </div>
          <p className="text-[10px] text-zinc-500 mt-2 font-mono">Рекомендуемая норма: 20%</p>
        </div>

        <div className="bg-zinc-950/40 border border-zinc-850 rounded-2xl p-4">
          <span className="block text-[10px] font-mono text-purple-400 uppercase tracking-widest font-black">СПАСЕНО СРЕДСТВ</span>
          <div className="flex justify-between items-baseline mt-2">
            <span className="text-2xl font-black text-zinc-100 font-mono">+{totalSavedSum} {profile.currency}</span>
            <span className="text-[10px] text-purple-400 font-mono font-black">АКТИВИРОВАНО</span>
          </div>
          <div className="w-full h-1.5 bg-zinc-950 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-purple-600 animate-pulse" style={{ width: '100%' }} />
          </div>
          <p className="text-[10px] text-zinc-500 mt-2 font-mono font-medium">Включая прямые сборы и анти-траты</p>
        </div>

        <div className="bg-zinc-950/40 border border-zinc-850 rounded-2xl p-4">
          <span className="block text-[10px] font-mono text-red-400 uppercase tracking-widest font-black">ПОВЕРЖЕНО БОССОВ</span>
          <div className="flex justify-between items-baseline mt-2">
            <span className="text-2xl font-black text-zinc-100 font-mono">{defeatedBosses} / {totalBosses}</span>
            <span className="text-[10px] text-red-400 font-mono font-bold">{bossDefeatedPercent}% ПОБЕД</span>
          </div>
          <div className="w-full h-1.5 bg-zinc-950 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-red-650" style={{ width: `${bossDefeatedPercent}%` }} />
          </div>
          <p className="text-[10px] text-zinc-500 mt-2 font-mono font-medium">Закрытые крупные долгосрочные цели</p>
        </div>

        <div className="bg-zinc-950/40 border border-zinc-850 rounded-2xl p-4">
          <span className="block text-[10px] font-mono text-yellow-500 uppercase tracking-widest font-black">КВЕСТ-ПОДВИГИ</span>
          <div className="flex justify-between items-baseline mt-2">
            <span className="text-2xl font-black text-zinc-100 font-mono">{completedQuests} / {totalQuests}</span>
            <span className="text-[10px] text-yellow-500 font-mono font-bold">{completedPercentClamped}% ГОТОВО</span>
          </div>
          <div className="w-full h-1.5 bg-zinc-950 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-yellow-450" style={{ width: `${completedPercentClamped}%` }} />
          </div>
          <p className="text-[10px] text-zinc-500 mt-2 font-mono font-medium">Регулярные еженедельные поручения</p>
        </div>

      </div>

      {/* CHARTS LAYOUT ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* CHART 1: DIRECT SAVINGS STRUCTURE (SVG PIE GRAPH) */}
        <div className="cyber-card rounded-2xl p-5 flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-sm font-mono font-bold text-purple-400 uppercase tracking-wider font-black">СТРУКТУРА СБЕРЕЖЕНИЙ ГЕРОЯ</h3>
            <p className="text-xs text-zinc-500">Доли прямых пополнений по сравнению с анти-тратами</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-around py-4 gap-6">
            {/* SVG PIE */}
            <div className="relative w-40 h-40">
              <svg viewBox="0 0 100 100" className="transform -rotate-90 w-full h-full">
                {totalSavedSum === 0 ? (
                  // Empty state placeholder arc
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="#27272a" strokeWidth="12" />
                ) : (
                  <>
                    {/* Deposits Segment */}
                    <circle 
                      cx="50" 
                      cy="50" 
                      r="40" 
                      fill="transparent" 
                      stroke="#38bdf8" 
                      strokeWidth="12" 
                      strokeDasharray={`${depositRatio * 251.2} 251.2`} 
                    />
                    {/* Anti-spend Segment */}
                    <circle 
                      cx="50" 
                      cy="50" 
                      r="40" 
                      fill="transparent" 
                      stroke="#a855f7" 
                      strokeWidth="12" 
                      strokeDashoffset={`-${depositRatio * 251.2}`}
                      strokeDasharray={`${antiSpendRatio * 251.2} 251.2`} 
                    />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-bold">ИТОГО</span>
                <span className="text-sm font-black font-mono text-zinc-100 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-md shadow-md">{totalSavedSum} {profile.currency}</span>
              </div>
            </div>

            {/* Legend Details */}
            <div className="space-y-4 w-full sm:w-auto">
              <div className="flex items-center space-x-2.5">
                <div className="w-3 h-3 rounded-full bg-sky-400" />
                <div className="text-xs">
                  <span className="block font-bold text-zinc-200">Прямые пополнения (📥)</span>
                  <span className="block text-[10px] text-zinc-500 font-mono">
                    {totalDepositAmount} {profile.currency} ({Math.round(depositRatio * 100)}%)
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-2.5">
                <div className="w-3 h-3 rounded-full bg-purple-550" />
                <div className="text-xs">
                  <span className="block font-bold text-zinc-200">Сбережения Анти-трат (🙅)</span>
                  <span className="block text-[10px] text-zinc-500 font-mono">
                    {totalAntiSpendAmount} {profile.currency} ({Math.round(antiSpendRatio * 100)}%)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CHART 2: PROGRESS RADAR CHART / VALUE REPORT */}
        <div className="cyber-card rounded-2xl p-5">
          <div className="mb-4">
            <h3 className="text-sm font-mono font-bold text-purple-400 uppercase tracking-wider font-black">ОТНОСИТЕЛЬНАЯ ИНТЕНСИВНОСТЬ (АКТИВНОСТЬ)</h3>
            <p className="text-xs text-zinc-500">Оценка финансовой дисциплины за последние транзакции</p>
          </div>

          <div className="space-y-5">
            {/* Disciplinary Level bars */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-zinc-350">⚔️ Сила отражения атак (Анти-траты):</span>
                <span className="text-purple-400 font-bold">{antiSpendsCount * 20}/100</span>
              </div>
              <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden p-[1px]">
                <div className="h-full bg-purple-550 rounded-full" style={{ width: `${Math.min(100, antiSpendsCount * 20)}%` }} />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-zinc-350">🛡️ Стабильность сбора (Сохранение регулярного):</span>
                <span className="text-sky-450 font-bold">{Math.min(100, Math.round(deposits.length * 15))}/100</span>
              </div>
              <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden p-[1px]">
                <div className="h-full bg-sky-450 rounded-full" style={{ width: `${Math.min(100, deposits.length * 15)}%` }} />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-zinc-350">🔥 Бонус Света (Streak Combo):</span>
                <span className="text-red-400 font-bold">{Math.min(100, profile.streakDays * 10)}/100</span>
              </div>
              <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden p-[1px]">
                <div className="h-full bg-red-400 rounded-full" style={{ width: `${Math.min(100, profile.streakDays * 10)}%` }} />
              </div>
            </div>

            <div className="bg-zinc-950/60 border border-dashed border-zinc-800 rounded-xl p-3 flex items-start space-x-2.5">
              <Activity className="w-4 h-4 text-purple-400 shrink-0 mt-0.5 animate-pulse" />
              <div className="text-[11px] text-zinc-400">
                <span className="font-bold text-zinc-200 block">АНАЛИЗ ИЖЕНЕРА_ИИ:</span>
                Вы {antiSpendsCount > 0 ? 'уверенно блокируете ненужные траты' : 'редко используете анти-траты'}. Каждый отказ дает вам дополнительный XP множитель бонуса, повышая здоровье питомца на 15%!
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
