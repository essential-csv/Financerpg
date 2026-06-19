/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useGame, getXpNeededForLevel } from '../context/GameContext';
import { TransactionType } from '../types';
import PetWidget from './PetWidget';
import { 
  Zap, 
  Coins, 
  TrendingUp, 
  Flame, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Plus, 
  Coffee, 
  ShoppingBag, 
  Car, 
  Sparkles,
  BookOpen,
  CalendarDays,
  ListFilter
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Visual coins splash generator
interface SplashCoin {
  id: string;
  x: number;
  y: number;
  val: string;
}

export default function DashboardView({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const { 
    profile, 
    transactions, 
    quests, 
    goals, 
    addTransaction, 
    triggerCoinSound, 
    setTriggerCoinSound,
    activeSavingGoal,
    claimSavingGoalReward
  } = useGame();

  const [inputAmount, setInputAmount] = useState<number | ''>('');
  const [noteText, setNoteText] = useState('');
  const [transactionType, setTransactionType] = useState<TransactionType>(TransactionType.DEPOSIT);
  const [showSplashCoins, setShowSplashCoins] = useState<SplashCoin[]>([]);
  const [errorMessage, setErrorMessage] = useState('');

  // Prefilled anti-spend templates
  const antiSpendTemplates = [
    { title: 'Отказ от Кофе', amt: 250, note: 'Сварено дома вместо Starbucks☕', icon: Coffee },
    { title: 'Домашний Ужин', amt: 1200, note: 'Приготовлен ужин вместо доставки суши🍣', icon: ShoppingBag },
    { title: 'Пешая прогулка', amt: 400, note: 'Пешком вместо Uber🚕', icon: Car },
  ];

  const handleQuickTemplate = (amt: number, note: string) => {
    // Generate splash elements
    const newCoins: SplashCoin[] = Array.from({ length: 6 }).map((_, i) => ({
      id: Math.random().toString(),
      x: (Math.random() * 200) - 100, // horizontal spread
      y: -100 - (Math.random() * 100), // vertical upward float
      val: `+${Math.round(amt * 0.3 + 40)} XP` // reward text
    }));
    
    setShowSplashCoins(newCoins);
    addTransaction(amt, TransactionType.ANTI_SPEND, note);
    setTimeout(() => setShowSplashCoins([]), 1200);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputAmount || inputAmount <= 0) {
      setErrorMessage('Пожалуйста, укажите сумму больше нуля!');
      return;
    }
    setErrorMessage('');

    const amt = Number(inputAmount);

    // Coins animation
    const newCoins: SplashCoin[] = Array.from({ length: 5 }).map((_, i) => ({
      id: Math.random().toString(),
      x: (Math.random() * 200) - 100,
      y: -80 - (Math.random() * 80),
      val: transactionType === TransactionType.ANTI_SPEND ? 'XP MULTIPLIER! 🚀' : '+XP ✨'
    }));

    setShowSplashCoins(newCoins);
    addTransaction(amt, transactionType, noteText);
    
    // Clear form
    setInputAmount('');
    setNoteText('');
    
    setTimeout(() => {
      setShowSplashCoins([]);
    }, 1200);
  };

  const xpNeeded = getXpNeededForLevel(profile.level);
  const xpPercent = Math.min(100, Math.round((profile.currentXp / xpNeeded) * 100));

  // Extract totals
  const totalSaved = transactions.reduce((acc, curr) => acc + curr.amount, 0);
  const antiSpendsCount = transactions.filter(t => t.type === TransactionType.ANTI_SPEND).length;
  
  // Calculate recommended monthly target vs saved this month
  const activeMonthlyQuest = quests.find(q => q.id === 'q_monthly');
  const activeQuestsList = quests.filter(q => q.status === 'active');
  const activeBossesList = goals.filter(g => !g.isBossDefeated);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative" id="finance-dashboard">
      
      {/* LEFT COLUMN: Pet & Main Bio (Stats) */}
      <div className="lg:col-span-1 space-y-6">
        {/* CHARACTER STATS CARD */}
        <div className="cyber-card rounded-2xl p-5 relative overflow-hidden shadow-lg">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex flex-col mb-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase text-zinc-500">Character Level</span>
              <span className="text-[10px] px-2 py-0.5 bg-purple-500/20 text-purple-400 rounded font-semibold tracking-wider font-mono">
                {profile.gold > 5000 ? 'GOLD HOARDER' : 'PRO SAVER'}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-3xl font-black neon-text-blue">LVL {profile.level}</span>
              <span className="text-xs font-semibold text-zinc-300 truncate tracking-wide">
                {profile.username || 'Сберегатель'}
              </span>
            </div>
          </div>

          {/* XP PROGRESS BAR */}
          <div className="space-y-1.5 mb-5">
            <div className="flex justify-between text-[10px] font-mono text-zinc-400">
              <span className="font-bold">XP PROGRESS</span>
              <span>{profile.currentXp} / {xpNeeded} XP</span>
            </div>
            <div className="w-full h-3 bg-zinc-950 rounded-full overflow-hidden border border-zinc-850 p-[1.5px]">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${xpPercent}%` }}
                className="xp-gradient h-full rounded-full shadow-[0_0_8px_#38bdf8]"
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* RPG STATS ROW */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-zinc-950/40 border border-zinc-800 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center space-x-1 text-yellow-450 mb-1">
                <Coins className="w-3.5 h-3.5 text-yellow-500" />
                <span className="text-[9px] font-mono font-black tracking-widest text-[#a1a1aa]">GOLD</span>
              </div>
              <p className="text-base font-black text-yellow-400 font-mono">
                {profile.gold}
              </p>
            </div>

            <div className="bg-zinc-950/40 border border-zinc-800 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center space-x-1 text-orange-550 mb-1">
                <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500/20" />
                <span className="text-[9px] font-mono font-black tracking-widest text-[#a1a1aa]">STREAK</span>
              </div>
              <p className="text-base font-black text-orange-500 font-mono">
                {profile.streakDays}
              </p>
            </div>

            <div className="bg-zinc-950/40 border border-zinc-800 rounded-xl p-2.5 text-center">
              <div className="flex items-center justify-center space-x-1 text-emerald-450 mb-1">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-[9px] font-mono font-black tracking-widest text-[#a1a1aa]">SAVED</span>
              </div>
              <p className="text-xs font-black text-[#f4f4f5] font-mono truncate" title={`${totalSaved} ${profile.currency}`}>
                {totalSaved}
              </p>
            </div>
          </div>
        </div>

        {/* SAVING GOAL PORTAL WIDGET */}
        <div className="cyber-card rounded-2xl p-5 relative overflow-hidden shadow-lg border-l-4 border-sky-400 select-none">
          <div className="flex justify-between items-center mb-3 border-b border-zinc-900 pb-2">
            <span className="text-[10px] font-mono font-bold text-sky-450 uppercase tracking-wider flex items-center space-x-1.5">
              <span>🎯</span>
              <span>Фокусная Цель</span>
            </span>
            <button 
              onClick={() => setActiveTab('saving_goal')}
              className="text-[9px] font-mono font-black text-sky-400 hover:text-sky-300 transition duration-150 uppercase"
            >
              {activeSavingGoal ? 'Изменить' : 'Настроить'} &rarr;
            </button>
          </div>

          {activeSavingGoal ? (
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-black text-zinc-100 truncate uppercase tracking-tight">{activeSavingGoal.title}</h4>
                <div className="flex justify-between items-end text-[10px] font-mono text-zinc-400 mt-1.5">
                  <span>{activeSavingGoal.currentAmount.toLocaleString()} / {activeSavingGoal.targetAmount.toLocaleString()} {profile.currency}</span>
                  <span className="font-black text-sky-450">
                    {Math.min(100, Math.round((activeSavingGoal.currentAmount / activeSavingGoal.targetAmount) * 100))}%
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden p-[1px] border border-zinc-900">
                <div 
                  className={`h-full rounded-full transition duration-300 ${
                    activeSavingGoal.currentAmount >= activeSavingGoal.targetAmount 
                      ? 'bg-yellow-450 shadow-[0_0_8px_#eab308]' 
                      : 'bg-gradient-to-r from-sky-400 to-indigo-500 shadow-[0_0_6px_rgba(56,189,248,0.4)]'
                  }`}
                  style={{ width: `${Math.min(100, Math.round((activeSavingGoal.currentAmount / activeSavingGoal.targetAmount) * 100))}%` }}
                />
              </div>

              {activeSavingGoal.currentAmount >= activeSavingGoal.targetAmount ? (
                <button
                  onClick={claimSavingGoalReward}
                  className="w-full bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 hover:brightness-110 text-zinc-950 font-mono text-[9px] font-black py-2.5 rounded-xl transition duration-150 flex items-center justify-center space-x-1 shadow-md animate-pulse cursor-pointer uppercase text-zinc-950"
                >
                  <span>🏆 Забрать Награду!</span>
                </button>
              ) : (
                <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 bg-zinc-950/30 border border-zinc-900/50 px-2 py-1.5 rounded-lg">
                  <span>Награда: +{(activeSavingGoal.targetAmount * 0.08 + 20).toFixed(0)}G</span>
                  <span>+{(activeSavingGoal.targetAmount * 0.15 + 50).toFixed(0)} XP</span>
                </div>
              )}
            </div>
          ) : (
            <div className="py-2.5 text-center">
              <p className="text-[10px] text-zinc-500 leading-normal max-w-[200px] mx-auto">
                У вас нет активной цели накопления. Поставьте финансовую цель и прокачивайтесь быстрее!
              </p>
              <button
                onClick={() => setActiveTab('saving_goal')}
                className="mt-3.5 px-3.5 py-2 bg-zinc-950 border border-zinc-850 hover:border-sky-500/20 text-sky-400 font-mono text-[9px] font-bold rounded-xl transition cursor-pointer uppercase inline-flex items-center space-x-1 active:scale-95"
              >
                <span>Начать копить</span>
                <span>➕</span>
              </button>
            </div>
          )}
        </div>

        {/* COMPANION PET WIDGET */}
        <PetWidget />
      </div>

      {/* CENTER COLUMN: Budget Input, Transgressions Converter, Action Wheels */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* INTERACTIVE TRANSACTION MODULE */}
        <div className="cyber-card rounded-2xl p-6 shadow-lg relative">
          
          {/* Action Exploding Coins Particle Simulation */}
          <AnimatePresence>
            {showSplashCoins.map(coin => (
              <motion.div
                key={coin.id}
                initial={{ opacity: 1, scale: 0.5, x: 0, y: 0 }}
                animate={{ opacity: 0, scale: 1.5, x: coin.x, y: coin.y }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="absolute left-1/2 bottom-1/2 transform -translate-x-1/2 pointer-events-none z-50 font-mono text-sm leading-none bg-yellow-400 text-zinc-950 font-bold px-3 py-1.5 rounded-full shadow-[0_0_15px_rgba(250,204,21,0.6)] flex items-center space-x-1"
              >
                <span>🪙</span>
                <span>{coin.val}</span>
              </motion.div>
            ))}
          </AnimatePresence>

          <div className="border-b border-zinc-800 pb-4 mb-4 flex justify-between items-center flex-wrap gap-2">
            <div>
              <h2 className="text-sm font-mono text-purple-400 tracking-wider uppercase font-black">ФИНАНСОВЫЙ ТЕРМИНАЛ ЗАПИСЕЙ</h2>
              <p className="text-xs text-zinc-400">Вводите платежи или конвертируйте анти-траты в XP персонажа</p>
            </div>
            
            <div className="flex bg-zinc-950 border border-zinc-850 rounded-lg p-1">
              <button
                type="button"
                onClick={() => setTransactionType(TransactionType.DEPOSIT)}
                className={`px-3 py-1.5 text-xs font-mono font-bold rounded-md transition ${transactionType === TransactionType.DEPOSIT ? 'bg-zinc-800 text-white border border-zinc-700 shadow-md font-extrabold' : 'text-zinc-500 hover:text-white'}`}
              >
                📥 Плюс
              </button>
              <button
                type="button"
                onClick={() => setTransactionType(TransactionType.ANTI_SPEND)}
                className={`px-3 py-1.5 text-xs font-mono font-bold rounded-md transition ${transactionType === TransactionType.ANTI_SPEND ? 'bg-purple-600 text-white shadow-md' : 'text-zinc-500 hover:text-white'}`}
              >
                🙅 Спас!
              </button>
            </div>
          </div>

          {errorMessage && (
            <div className="mb-4 bg-rose-950/20 border border-rose-500/40 rounded-xl p-3 text-rose-300 text-xs text-center font-mono">
              ⚠️ {errorMessage}
            </div>
          )}

          {/* Quick templates for Anti-Spend (only if anti-spend selected) */}
          {transactionType === TransactionType.ANTI_SPEND && (
            <div className="mb-6">
              <span className="block text-[10px] font-mono text-purple-400 uppercase tracking-widest mb-2.5 font-bold">Быстрые экспресс-отказы (Двойной XP-бонус!):</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {antiSpendTemplates.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleQuickTemplate(item.amt, item.note)}
                      className="bg-zinc-950 hover:bg-zinc-900 border border-zinc-850 hover:border-purple-500/40 rounded-xl p-3 text-left transition active:scale-95 flex items-start space-x-2.5 group"
                    >
                      <div className="p-1.5 bg-purple-950/50 rounded-lg border border-purple-500/20 text-purple-400 group-hover:text-purple-300">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-xs font-bold text-zinc-200 truncate">{item.title}</span>
                        <span className="block text-[10px] text-purple-400 font-mono font-medium">+{item.amt} {profile.currency}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Main Form */}
          <form onSubmit={handleCustomSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1">
                <label className="block text-[10px] font-mono text-purple-400 uppercase tracking-widest mb-1.5 font-bold">Сумма ({profile.currency})</label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    placeholder="0"
                    value={inputAmount}
                    onChange={(e) => setInputAmount(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500/40 transition font-mono"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-mono text-purple-400 uppercase tracking-widest mb-1.5 font-bold">Описание / Заметка квеста</label>
                <input
                  type="text"
                  maxLength={50}
                  placeholder={transactionType === TransactionType.DEPOSIT ? 'Ввод доходов, подарок, возврат долга...' : 'От какого соблазна вы героически устояли сегодня?'}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500/40 transition font-mono"
                />
              </div>
            </div>

            <div className="text-right">
              <button
                type="submit"
                className={`w-full py-3.5 px-6 rounded-xl text-xs font-mono font-bold tracking-widest transition duration-300 shadow-md transform active:scale-[0.98] flex items-center justify-center space-x-2 ${
                  transactionType === TransactionType.DEPOSIT 
                    ? 'bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 shadow-lg' 
                    : 'bg-purple-600 hover:bg-purple-500 text-white shadow-xl shadow-purple-900/20'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>
                  {transactionType === TransactionType.DEPOSIT ? 'ЗАРЕГИСТРИРОВАТЬ ПОПОЛНЕНИЕ' : 'ЗАФИКСИРОВАТЬ АНТИ-ТРАТУ (+БОНУСЫ!)'}
                </span>
              </button>
            </div>
          </form>
        </div>

        {/* QUESTS & BOSS PREVIEWS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-2">
          {/* Active Quests Preview */}
          <div className="cyber-card rounded-2xl p-4 flex flex-col shadow-lg">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xs font-mono font-bold text-purple-400 uppercase tracking-wider flex items-center space-x-1.5 font-black">
                <Sparkles className="w-3.5 h-3.5" />
                <span>АКТИВНЫЕ КВЕСТЫ ({activeQuestsList.length})</span>
              </h3>
              <button onClick={() => setActiveTab('quests')} className="text-[10px] font-mono text-purple-400 hover:text-purple-300 transition uppercase font-bold">Все &rarr;</button>
            </div>

            <div className="space-y-2.5 flex-1 select-none">
              {activeQuestsList.length === 0 ? (
                <div className="h-28 flex flex-col items-center justify-center text-center p-3 border border-dashed border-zinc-800 rounded-xl">
                  <span className="text-xl">🏆</span>
                  <p className="text-xs text-zinc-500 mt-1">Все задачи решены! Подождите следующего периода.</p>
                </div>
              ) : (
                activeQuestsList.slice(0, 2).map((q, idx) => {
                  const questProgress = Math.min(100, Math.round((q.currentAmount / q.targetAmount) * 100));
                  return (
                    <div key={idx} className="bg-zinc-950/40 border border-zinc-850 rounded-xl p-3 space-y-2 border-l-4 border-emerald-500">
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-xs font-bold text-zinc-200 truncate">{q.title}</span>
                        <span className="text-[9px] font-mono bg-zinc-950 border border-zinc-800 text-purple-400 px-1.5 py-0.5 rounded-md uppercase font-bold">
                          {q.type === 'daily' ? 'День' : q.type === 'weekly' ? 'Неделя' : 'Месяц'}
                        </span>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] font-mono text-zinc-500">
                          <span>Внесено: {q.currentAmount} / {q.targetAmount} {profile.currency}</span>
                          <span className="text-emerald-400 font-bold">{questProgress}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden p-[1px]">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${questProgress}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Active Bosses Preview */}
          <div className="cyber-card rounded-2xl p-4 flex flex-col shadow-lg">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xs font-mono font-bold text-red-500 uppercase tracking-wider flex items-center space-x-1.5 font-black">
                <Zap className="w-3.5 h-3.5" />
                <span>БИТВА С БОССАМИ ({activeBossesList.length})</span>
              </h3>
              <button onClick={() => setActiveTab('bosses')} className="text-[10px] font-mono text-purple-400 hover:text-purple-300 transition uppercase font-bold">Все &rarr;</button>
            </div>

            <div className="space-y-2.5 flex-1 select-none">
              {activeBossesList.length === 0 ? (
                <div className="h-28 flex flex-col items-center justify-center text-center p-3 border border-dashed border-zinc-800 rounded-xl">
                  <span className="text-xl">🙌</span>
                  <p className="text-xs text-zinc-500 mt-1">Все финансовые супербоссы повержены!</p>
                </div>
              ) : (
                activeBossesList.slice(0, 1).map((g, idx) => {
                  const hpPercent = Math.round((g.bossHp / g.bossMaxHp) * 100);
                  return (
                    <div key={idx} className="bg-zinc-950/40 border border-zinc-850 rounded-xl p-3 text-center space-y-2 relative overflow-hidden">
                      <div className="flex items-center space-x-4">
                        <span className="text-4xl filter drop-shadow-[0_0_15px_rgba(239,68,68,0.3)] animate-bounce">{g.bossImage}</span>
                        <div className="flex-1 text-left min-w-0">
                          <span className="block text-xs font-bold text-zinc-200 truncate">{g.title}</span>
                          <span className="block text-[9px] font-mono text-zinc-550 uppercase font-bold">HP БОССА (СБАЛАНСИРОВАТЬ СБЕРЕЖЕНИЕ)</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] font-mono text-zinc-400">
                          <span className="text-red-400 font-bold">HP БОССА: {g.bossHp} / {g.bossMaxHp}</span>
                          <span className="text-red-400 font-bold">{hpPercent}% REMAINING</span>
                        </div>
                        <div className="w-full h-2.5 bg-zinc-950 rounded-full overflow-hidden p-[1px] border border-zinc-850 relative">
                          <div className="hp-gradient h-full rounded-full shadow-[0_0_15px_rgba(239,68,68,0.5)]" style={{ width: `${hpPercent}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* FUTURISTIC TRANSACTION LOG */}
        <div className="cyber-card rounded-2xl p-5 shadow-lg">
          <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
            <div>
              <h3 className="text-xs font-mono font-bold text-purple-400 uppercase tracking-widest font-black bg-gradient-to-r from-purple-400 to-sky-400 bg-clip-text text-transparent">КОМПЬЮТЕР_ЖУРНАЛИРОВАНИЯ</h3>
              <p className="text-[10px] text-zinc-500">Залоги транзакционной активности вашего рыцаря</p>
            </div>
            
            <span className="text-xs font-mono text-zinc-500 flex items-center space-x-1 font-bold">
              <ListFilter className="w-3.5 h-3.5" />
              <span>LOGS: {transactions.length} ITEMS</span>
            </span>
          </div>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {transactions.length === 0 ? (
              <div className="py-8 text-center text-zinc-650 border border-dashed border-zinc-800 rounded-xl font-mono text-xs">
                НЕТ СООТВЕТСТВУЮЩИХ ЗАПИСЕЙ. НАЧНИТЕ ПУТЕШЕСТВИЕ С ЗАПИСИ!
              </div>
            ) : (
              transactions.map((tx, idx) => {
                const isAnti = tx.type === TransactionType.ANTI_SPEND;
                return (
                  <motion.div
                    key={tx.id || idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex justify-between items-center p-3 bg-zinc-950/40 border border-zinc-850 hover:border-zinc-750 rounded-xl transition font-mono text-xs text-zinc-300"
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className={`p-1.5 rounded-lg border shrink-0 ${
                        isAnti 
                          ? 'bg-purple-950/40 border-purple-500/20 text-purple-400' 
                          : 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400'
                      }`}>
                        {isAnti ? <ArrowDownLeft className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                      </div>
                      
                      <div className="min-w-0">
                        <p className="font-bold text-zinc-205 truncate">{tx.note}</p>
                        <p className="text-[9px] text-zinc-550">
                          {new Date(tx.createdAt).toLocaleDateString()} {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className={`font-bold ${isAnti ? 'text-purple-400' : 'text-emerald-400'}`}>
                        {isAnti ? '-' : '+'}{tx.amount} {profile.currency}
                      </p>
                      <div className="flex items-center justify-end space-x-1.5 text-[9px] text-yellow-500 font-bold">
                        <span>+{tx.xpReward} XP</span>
                        <span>•</span>
                        <span>+{tx.goldReward}G</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
