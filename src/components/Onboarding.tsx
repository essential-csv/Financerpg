/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Sparkles, Coins, Zap, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function Onboarding() {
  const { onboard } = useGame();
  const [name, setName] = useState('');
  const [income, setIncome] = useState<number | ''>('');
  const [currency, setCurrency] = useState('₽');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Пожалуйста, укажите имя вашего Героя!');
      return;
    }
    if (income === '' || income <= 0) {
      setError('Укажите корректный ежемесячный доход для настройки баланса игры.');
      return;
    }
    setError('');
    setSuccess(true);
    
    // Smooth delay for cyber transition
    setTimeout(() => {
      onboard(name.trim(), Number(income), currency);
    }, 1200);
  };

  const recommendSavings = income ? Math.round(Number(income) * 0.2) : 0;

  return (
    <div className="min-h-screen bg-[#0a0f1d] text-gray-100 flex items-center justify-center p-4 selection:bg-cyan-500 selection:text-black overflow-hidden relative">
      {/* Cyberpunk Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:4rem_4rem]" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg bg-[#0f172a]/95 border-2 border-cyan-500/30 rounded-2xl p-6 md:p-8 shadow-[0_0_50px_rgba(6,182,212,0.15)] backdrop-blur-md relative z-10"
        id="onboarding-terminal"
      >
        {/* Terminal Header */}
        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-4 mb-6">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-rose-500 animate-pulse" />
            <span className="font-mono text-xs text-cyan-400 tracking-wider">SYSTEM_INIT_FINANCE_RPG_v1.0.0</span>
          </div>
          <span className="text-xs text-purple-400 font-mono">STATUS: ONLINE</span>
        </div>

        {!success ? (
          <>
            <div className="text-center mb-6">
              <motion.div 
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ repeat: Infinity, duration: 4, type: 'tween', ease: 'easeInOut' }}
                className="inline-block p-3 bg-cyan-950/40 rounded-full border border-cyan-500/30 mb-3"
              >
                <Coins className="w-10 h-10 text-cyan-400" />
              </motion.div>
              <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 via-teal-300 to-purple-400 bg-clip-text text-transparent">
                FinanceRPG
              </h1>
              <p className="text-sm text-gray-400 mt-2">
                Превратите экономию и планирование бюджета в увлекательную RPG-ролевую игру. Прокачивайте уровень, побеждайте финансовые соблазны как боссов и эволюционируйте своего питомца!
              </p>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-rose-950/40 border border-rose-500/50 rounded-xl p-3 flex items-start space-x-2.5 mb-5 text-rose-200 text-xs"
              >
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1.5">
                  Имя вашего Героя
                </label>
                <input
                  type="text"
                  maxLength={18}
                  placeholder="Например, Баффит, Нео, Ада"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl px-4 py-3 text-sm text-gray-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition duration-150 font-mono"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1.5">
                    Чистый доход в месяц
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="Например, 80000"
                    value={income}
                    onChange={(e) => setIncome(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl px-4 py-3 text-sm text-gray-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition duration-150 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1.5">
                    Валюта
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl px-3 py-3 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition duration-150 font-mono appearance-none"
                  >
                    <option value="₽">₽ (RUB)</option>
                    <option value="$">$ (USD)</option>
                    <option value="€">€ (EUR)</option>
                    <option value="₸">₸ (KZT)</option>
                    <option value="₴">₴ (UAH)</option>
                  </select>
                </div>
              </div>

              {income !== '' && income > 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-slate-900/60 border border-purple-500/20 rounded-xl p-4 space-y-2 text-xs text-gray-300"
                >
                  <div className="flex items-center space-x-1.5 text-purple-400 font-mono font-bold">
                    <Zap className="w-3.5 h-3.5" />
                    <span>РЕКОМЕНДАЦИИ ИИ_ГЕЙМДИЗАЙНЕРА:</span>
                  </div>
                  <p>
                    Для здорового баланса вашего бюджета рекомендуется откладывать не менее <span className="text-cyan-400 font-bold">20% ({recommendSavings} {currency})</span>.
                  </p>
                  <p className="text-gray-400">
                    Ваш первый Главный Квест месяца будет сгенерирован автоматически с целью накопления <span className="text-purple-400 font-bold">{Math.round(income * 0.15)} {currency}</span> (15%). Начнем с бережного темпа!
                  </p>
                </motion.div>
              )}

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-cyan-500 via-teal-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-gray-950 hover:text-white font-extrabold py-3.5 px-6 rounded-xl transition-all duration-300 transform active:scale-95 shadow-[0_4px_20px_rgba(6,182,212,0.3)] hover:shadow-[0_4px_25px_rgba(168,85,247,0.4)] flex items-center justify-center space-x-2 font-mono group"
              >
                <span>СОЗДАТЬ ПЕРСОНАЖА</span>
                <Sparkles className="w-4 h-4 group-hover:animate-spin" />
              </button>
            </form>
          </>
        ) : (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, type: 'spring', bounce: 0.4 }}
            >
              <CheckCircle2 className="w-16 h-16 text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.4)]" />
            </motion.div>
            <h2 className="text-2.5xl font-bold font-mono tracking-tight text-white">
              ГЕРОЙ УСПЕШНО СОЗДАН!
            </h2>
            <div className="text-xs font-mono text-cyan-400">
              Инициализация игрового мира...
              <div className="w-48 h-1 bg-slate-800 rounded-full mx-auto mt-3 overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 1 }}
                  className="h-full bg-gradient-to-r from-cyan-400 to-purple-500"
                />
              </div>
            </div>
            <p className="text-xs text-gray-500 max-w-xs mt-2 font-mono">
              Добро пожаловать, {name}. Готовьтесь победить свои финансовые долги и уязвимости.
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
