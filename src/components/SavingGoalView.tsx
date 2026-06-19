/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Target, Coins, Trophy, Sparkles, Plus, CheckCircle, Flame, ArrowRight, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';

export default function SavingGoalView() {
  const { 
    activeSavingGoal, 
    startSavingGoal, 
    claimSavingGoalReward, 
    addTransaction,
    profile 
  } = useGame();

  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState<number | ''>('');
  const [error, setError] = useState<string | null>(null);
  const [manualContribution, setManualContribution] = useState<number | ''>('');

  const handleStartGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Введите название цели накопления');
      return;
    }
    if (!targetAmount || targetAmount <= 0) {
      setError('Введите положительную сумму цели');
      return;
    }

    startSavingGoal(title.trim(), Number(targetAmount));
    setTitle('');
    setTargetAmount('');
    setError(null);
  };

  const handleManualInvest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualContribution || manualContribution <= 0) return;
    
    // Add transaction list as a deposit targeting the goal!
    addTransaction(
      Number(manualContribution), 
      // Mark as deposit
      'deposit' as any, 
      `Прямой вклад в цель: ${activeSavingGoal?.title}`
    );
    setManualContribution('');
  };

  // Preset templates to choose or fill quickly
  const presets = [
    { title: '🎧 Беспроводные Наушники', amount: 15000 },
    { title: '💻 Киберкомпьютер', amount: 120000 },
    { title: '🌴 Цифровой Кочевник Trip', amount: 80000 },
    { title: '🚗 Электробайк / Авто', amount: 500000 },
  ];

  if (!activeSavingGoal) {
    return (
      <div className="space-y-6">
        {/* Banner introduction with vibrant cyan/blue palette */}
        <div className="cyber-card rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-sky-400 to-indigo-500" />
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center space-x-2 text-sky-450 mb-1.5">
                <Target className="w-5 h-5" />
                <span className="text-xs font-mono uppercase tracking-widest font-black">СТРАТЕГИЧЕСКОЕ ПЛАНИРОВАНИЕ</span>
              </div>
              <h2 className="text-2xl font-black text-zinc-100 uppercase tracking-tight">ЦЕЛЬ НАКОПЛЕНИЯ</h2>
              <p className="text-zinc-400 text-sm mt-1 max-w-xl">
                Установите одну фокусную цель. Записывая любые финансовые сбережения или анти-траты в систему, вы будете автоматически наполнять шкалу цели. По завершении вы получите крупный денежный и опыт-бонус!
              </p>
            </div>
            <div className="bg-sky-950/80 border border-sky-500/20 p-4 rounded-xl font-mono text-xs max-w-xs text-sky-305">
              💡 <span className="font-bold">Награда:</span> чем выше сумма вашей финансовой цели, тем больше опыта (XP) и золота (GOLD) вы получите в копилку!
            </div>
          </div>
        </div>

        {/* Set goal form */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="cyber-card rounded-2xl p-6 lg:col-span-2 space-y-4">
            <h3 className="text-sm font-mono text-sky-450 tracking-wider uppercase font-black">НОВАЯ ЦЕЛЬ НАКОПЛЕНИЯ</h3>
            
            <form onSubmit={handleStartGoal} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1.5 uppercase font-bold">Название Цели</label>
                <input
                  type="text"
                  maxLength={50}
                  placeholder="Например: Продвинутые наушники, Поездка или Подушка безопасности"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-sky-500 rounded-xl px-4 py-3 text-sm text-zinc-100 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1.5 uppercase font-bold">Сумма Накопления ({profile.currency})</label>
                <input
                  type="number"
                  min="1"
                  placeholder="Какая сумма необходима?"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-sky-500 rounded-xl px-4 py-3 text-sm text-zinc-100 outline-none transition"
                />
              </div>

              {error && (
                <p className="text-xs text-red-400 font-mono flex items-center space-x-1">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </p>
              )}

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-sky-400 to-indigo-500 text-zinc-950 hover:text-white font-mono font-black py-3 px-4 rounded-xl transition duration-200 shadow-md hover:shadow-lg active:scale-95 text-xs tracking-wider flex items-center justify-center space-x-2"
              >
                <span>АКТИВИРОВАТЬ ФИНАНСОВУЮ ЦЕЛЬ</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Quick presets templates */}
          <div className="cyber-card rounded-2xl p-6 space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-mono text-sky-450 tracking-wider uppercase font-black mb-1">БЫСТРЫЕ ШАБЛОНЫ</h3>
              <p className="text-xs text-zinc-400">Выберите готовый пресет для автозаполнения формы:</p>
            </div>

            <div className="space-y-2.5 my-3">
              {presets.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setTitle(p.title);
                    setTargetAmount(p.amount);
                  }}
                  className="w-full text-left bg-zinc-950 hover:bg-zinc-900 border border-zinc-850 hover:border-sky-500/30 p-2.5 rounded-xl transition flex justify-between items-center text-xs font-mono"
                >
                  <span className="text-zinc-200 font-bold truncate max-w-[150px]">{p.title}</span>
                  <span className="text-sky-400 font-bold font-mono shrink-0">{p.amount.toLocaleString()} {profile.currency}</span>
                </button>
              ))}
            </div>

            <p className="text-[10px] text-zinc-500 font-mono leading-normal text-center">
              *Все вклады из Дашборда автоматически заполняют эту шкалу.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Active Goal metrics
  const percent = Math.min(100, Math.round((activeSavingGoal.currentAmount / activeSavingGoal.targetAmount) * 100));
  const isCompleted = activeSavingGoal.status === 'completed' || percent >= 100;

  // Reward calculators
  const xpReward = Math.round(activeSavingGoal.targetAmount * 0.15 + 50);
  const goldReward = Math.round(activeSavingGoal.targetAmount * 0.08 + 20);

  return (
    <div className="space-y-6">
      {/* Immersive active goal tracker */}
      <div className="cyber-card rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-sky-400 to-indigo-500" />
        
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center space-x-2 text-sky-450 mb-1.5">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <span className="text-xs font-mono uppercase tracking-widest font-black text-sky-400">АКТИВНАЯ ФОКУСНАЯ ЦЕЛЬ</span>
            </div>
            <h2 className="text-3xl font-black text-zinc-100 uppercase tracking-tight flex items-center space-x-2.5">
              <span>{activeSavingGoal.title}</span>
              {isCompleted && <span className="text-xl bg-yellow-950/80 border border-yellow-500/40 text-yellow-400 font-mono px-2 py-0.5 rounded-full font-bold">ВЫПОЛНЕНО</span>}
            </h2>
          </div>
          <div className="text-right font-mono">
            <span className="text-xs text-zinc-500 block">НАЧАТА</span>
            <span className="text-xs text-zinc-300 font-bold">{new Date(activeSavingGoal.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Big visual meter bar */}
        <div className="my-8 space-y-2">
          <div className="flex justify-between items-end text-sm font-mono">
            <span className="text-zinc-400">Накоплено: <strong className="text-sky-400 text-lg font-mono font-bold">{activeSavingGoal.currentAmount.toLocaleString()} {profile.currency}</strong></span>
            <span className="text-zinc-400 text-right">Требуется: <strong className="text-zinc-200 text-lg font-mono font-bold">{activeSavingGoal.targetAmount.toLocaleString()} {profile.currency}</strong></span>
          </div>

          <div className="w-full h-5 bg-zinc-950 border border-zinc-900 rounded-full overflow-hidden p-0.5 relative">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className={`h-full rounded-full transition ${isCompleted ? 'bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.5)]' : 'bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500'}`}
            />
            {/* Center percentage bubble */}
            <span className="absolute inset-0 flex items-center justify-center font-mono text-[10px] font-black text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
              {percent}% СИНХРОНИЗАЦИИ
            </span>
          </div>
        </div>

        {/* Dynamic Rewards Display */}
        <div className="bg-zinc-950 border border-zinc-900 p-5 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div>
            <h4 className="text-xs font-mono text-zinc-500 uppercase tracking-wider mb-1">БОНУСНЫЙ ФОНД НАГРАД</h4>
            <p className="text-xs text-zinc-400 leading-normal">
              По достижении 100% вы сможете мгновенно зачислить эти ресурсы на ваш аккаунт!
            </p>
          </div>

          <div className="bg-zinc-900/40 border border-zinc-850 p-3 rounded-lg flex items-center space-x-3">
            <Sparkles className="w-5 h-5 text-sky-400" />
            <div>
              <span className="text-[10px] font-mono text-zinc-500 block uppercase font-bold">ОПЫТ ГЕРОЯ</span>
              <span className="text-base font-bold text-sky-400 font-mono">+{xpReward} XP</span>
            </div>
          </div>

          <div className="bg-zinc-900/40 border border-zinc-850 p-3 rounded-lg flex items-center space-x-3">
            <Coins className="w-5 h-5 text-yellow-500 fill-yellow-500/10" />
            <div>
              <span className="text-[10px] font-mono text-zinc-500 block uppercase font-bold">ЗОЛОТЫЕ КОРУНЫ</span>
              <span className="text-base font-bold text-yellow-500 font-mono">+{goldReward}G</span>
            </div>
          </div>
        </div>

        {/* Core completion button action */}
        {isCompleted ? (
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mt-6 p-1 bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 rounded-xl"
          >
            <button
              onClick={claimSavingGoalReward}
              className="w-full bg-zinc-950 hover:bg-zinc-900 text-yellow-400 font-mono font-black py-4 rounded-lg transition duration-200 text-sm tracking-widest flex items-center justify-center space-x-2 animate-pulse cursor-pointer border border-transparent hover:border-yellow-500/20"
            >
              <CheckCircle className="w-5 h-5 fill-yellow-500/10 text-yellow-400" />
              <span>ЗАВЕРШИТЬ ЦЕЛЬ И ЗАБРАТЬ НАГРАДУ ({xpReward} XP & {goldReward}G)</span>
            </button>
          </motion.div>
        ) : (
          <div className="mt-6 flex flex-col md:flex-row gap-4 items-center">
            {/* Direct invest feature */}
            <form onSubmit={handleManualInvest} className="w-full md:flex-1 bg-zinc-950 border border-zinc-900 p-2.5 rounded-xl flex items-center text-sm">
              <input
                type="number"
                min="1"
                placeholder="Внести ручной вклад"
                value={manualContribution}
                onChange={(e) => setManualContribution(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full bg-transparent border-none outline-none font-sans text-zinc-205 pl-2"
              />
              <button
                type="submit"
                className="bg-sky-500 hover:bg-sky-600 text-zinc-950 font-mono font-bold px-4 py-1.5 rounded-lg text-xs leading-none transition shrink-0 cursor-pointer"
              >
                ВНЕСTI
              </button>
            </form>

            <button
              onClick={() => {
                const conf = window.confirm('Вы действительно хотите отменить текущую цель накопления? Прогресс будет потерян.');
                if (conf) {
                  // Simply clear State goal
                  const clearState = () => {
                    const savedData = localStorage.getItem('finance_rpg_state');
                    if (savedData) {
                      try {
                        const parsed = JSON.parse(savedData);
                        parsed.activeSavingGoal = null;
                        localStorage.setItem('finance_rpg_state', JSON.stringify(parsed));
                      } catch (e) {}
                    }
                    window.location.reload();
                  };
                  clearState();
                }
              }}
              className="px-5 py-3 border border-red-500/20 text-red-400 bg-red-950/10 hover:bg-red-950/20 font-mono text-xs font-bold rounded-xl transition cursor-pointer shrink-0"
            >
              СБРОСИТЬ ТЕКУЩУЮ ЦЕЛЬ ⚠️
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
