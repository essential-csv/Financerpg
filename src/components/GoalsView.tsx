/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { 
  Zap, 
  Trash2, 
  Plus, 
  Skull, 
  Swords, 
  ShieldAlert, 
  Sparkles, 
  Calendar,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function GoalsView() {
  const { goals, createGoal, attackBoss, profile } = useGame();
  
  // Create Goal States
  const [showAddForm, setShowAddForm] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState<number | ''>('');
  const [deadline, setDeadline] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard' | 'raid'>('medium');
  const [errorMsg, setErrorMsg] = useState('');

  // Combat States
  const [targetBossId, setTargetBossId] = useState<string | null>(null);
  const [strikeAmount, setStrikeAmount] = useState<number | ''>('');
  const [combatLog, setCombatLog] = useState<string[]>([]);
  const [slashingBossId, setSlashingBossId] = useState<string | null>(null);

  const superBosses = [
    {
      title: 'Гоблин-Транжира 🍭',
      hp: 10000,
      difficulty: 'easy' as const,
      image: '🪙',
      description: 'Крадет монеты на бесполезные подписки, фастфуд и кофе на бегу.',
    },
    {
      title: 'Кибер-Призрак Скидок 👻',
      hp: 30000,
      difficulty: 'easy' as const,
      image: '🎟️',
      description: 'Затуманивает сознание фейковыми скидками 70% на ненужные товары!',
    },
    {
      title: 'Гаджет-Левиафан 📱',
      hp: 150000,
      difficulty: 'medium' as const,
      image: '🦾',
      description: 'Искуситель кредитных флагманов и ненужных апгрейдов электроники.',
    },
    {
      title: 'Автокредитный Цербер 🏎️',
      hp: 350000,
      difficulty: 'hard' as const,
      image: '🏎️',
      description: 'Грозный зверь переплат за красивую выхлопную трубу и понты!',
    },
    {
      title: 'Ипотечный Кракен 🐙🏰',
      hp: 600000,
      difficulty: 'hard' as const,
      image: '🐙',
      description: 'Огромный монстр глубин, требующий регулярной дани за ваше укрытие.',
    },
    {
      title: 'Строительный Колосс 🏰💎',
      hp: 850000,
      difficulty: 'raid' as const,
      image: '🏰',
      description: 'Исполин превосходной недвижимости. Подвиг победы — обрести цитадель!',
    },
    {
      title: '👑 НЕОНОВЫЙ ЛОРД ИНФЛЯЦИИ',
      hp: 1000000,
      difficulty: 'raid' as const,
      image: '🐉',
      description: 'Абсолютный Архи-босс. Пожирает фиатные накопления в запредельных размерах!',
    }
  ];

  const handleSummonCatalogBoss = (boss: typeof superBosses[0]) => {
    const defaultDeadline = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    createGoal(boss.title, boss.hp, defaultDeadline, boss.difficulty);
    setCombatLog(p => [`Вы призвали легендарного Супербосса: "${boss.title}" (HP: ${boss.hp} ${profile.currency})! Приготовьтесь к битве! ⚔️`, ...p]);
    setShowCatalog(false);
  };

  const handleSubmitGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Укажите имя для босса / цели!');
      return;
    }
    if (!targetAmount || targetAmount <= 100) {
      setErrorMsg('Сумма цели должна быть больше 100!');
      return;
    }
    setErrorMsg('');

    createGoal(title.trim(), Number(targetAmount), deadline, difficulty);
    
    // Reset Form
    setTitle('');
    setTargetAmount('');
    setDeadline('');
    setDifficulty('medium');
    setShowAddForm(false);
    
    setCombatLog(p => [`Вы призвали нового Босса целей: "${title.trim()}"! Приготовиться к бою! ⚔️`, ...p]);
  };

  const handleStrike = (goalId: string, bossTitle: string) => {
    if (!strikeAmount || Number(strikeAmount) <= 0) {
      alert('Укажите корректную сумму атаки (сбережения)!');
      return;
    }
    const amt = Number(strikeAmount);

    // Set animation target trigger
    setSlashingBossId(goalId);
    setTimeout(() => setSlashingBossId(null), 800);

    attackBoss(goalId, amt);
    
    const critChance = Math.random() > 0.7;
    const hitMsg = critChance 
      ? `💥 КРИТИЧЕСКИЙ УДАР! Нанесено ${amt * 2} урона по боссу "${bossTitle}"!`
      : `⚔️ Вы нанесли ${amt} урона по боссу "${bossTitle}"!`;

    setCombatLog(p => [hitMsg, ...p]);
    setStrikeAmount('');
    setTargetBossId(null);
  };

  return (
    <div className="space-y-6" id="goals-arena">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center cyber-card rounded-2xl p-5 gap-4 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-sky-450" />
        <div>
          <h2 className="text-xl font-extrabold text-zinc-100 font-mono tracking-tight flex items-center space-x-2">
            <Swords className="w-5 h-5 text-red-500 animate-pulse" />
            <span>БОСС_АРЕНА НАКОПЛЕНИЙ</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Связывайте финансовые цели с боссами. Урон боссу наносится каждый раз, когда вы пополняете копилку!
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setShowCatalog(!showCatalog);
              setShowAddForm(false);
            }}
            className="bg-zinc-900 border border-purple-500/35 hover:bg-zinc-850 text-purple-400 font-mono py-2.5 px-4 rounded-xl flex items-center space-x-2 transition duration-200 active:scale-95 text-xs font-bold tracking-wider cursor-pointer"
          >
            <Swords className="w-4 h-4 text-purple-400" />
            <span>{showCatalog ? 'СКРЫТЬ КАТАЛОГ СУПЕРБОССОВ' : 'КАТАЛОГ СУПЕРБОССОВ (10К-1М)'}</span>
          </button>

          <button
            onClick={() => {
              setShowAddForm(!showAddForm);
              setShowCatalog(false);
            }}
            className="bg-gradient-to-r from-purple-600 via-pink-500 to-sky-450 text-white hover:opacity-90 font-mono font-black py-2.5 px-5 rounded-xl flex items-center space-x-2 transition duration-200 active:scale-95 text-xs tracking-wider cursor-pointer"
          >
            <Plus className="w-4 h-4 text-white stroke-[3px]" />
            <span>СВОЙ БОСС</span>
          </button>
        </div>
      </div>

      {/* SUPERBOSS CATALOG BOX */}
      {showCatalog && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-950 border-2 border-pink-500/30 rounded-2xl p-6 shadow-2xl relative space-y-4"
        >
          <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
            <div>
              <h3 className="text-sm font-mono text-pink-400 uppercase tracking-widest font-black">ЛЕГЕНДАРНЫЕ СУПЕРБОССЫ (Progressive Targets)</h3>
              <p className="text-[11px] text-zinc-500">Выбирайте соперника по силам. Сражайтесь с ними за счет своих регулярных сбережений!</p>
            </div>
            <span className="text-xs font-mono bg-pink-950/40 border border-pink-500/20 text-pink-400 px-2 py-1 rounded">
              МАКС: 1 000 000 {profile.currency}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {superBosses.map((boss, idx) => (
              <div 
                key={idx} 
                className="bg-zinc-900/60 border border-zinc-850 hover:border-pink-500/20 rounded-xl p-4 flex flex-col justify-between space-y-3 transition group relative overflow-hidden"
              >
                <div className="absolute top-2 right-2 text-xs font-mono font-bold z-10">
                  <span className={`px-2 py-0.5 rounded text-[10px] uppercase border ${
                    boss.difficulty === 'easy' 
                      ? 'bg-sky-950/40 border-sky-500/20 text-sky-400'
                      : boss.difficulty === 'medium'
                        ? 'bg-purple-950/40 border-purple-500/20 text-purple-400'
                        : 'bg-rose-950/40 border-rose-500/20 text-rose-450'
                  }`}>
                    {boss.difficulty}
                  </span>
                </div>

                <div className="flex items-start space-x-3">
                  <span className="text-4xl filter drop-shadow-[0_0_8px_rgba(236,72,153,0.3)] select-none">
                    {boss.image}
                  </span>
                  <div>
                    <h4 className="font-extrabold text-sm text-zinc-100 font-mono tracking-tight">{boss.title}</h4>
                    <p className="text-xs font-mono text-pink-400 font-bold mt-1">
                      HP (ЦЕЛЬ): {boss.hp.toLocaleString()} {profile.currency}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-zinc-400 leading-relaxed min-h-[48px]">
                  {boss.description}
                </p>

                <button
                  onClick={() => handleSummonCatalogBoss(boss)}
                  className="w-full bg-pink-600/10 hover:bg-pink-600 text-pink-400 hover:text-white border border-pink-500/20 hover:border-none rounded-lg py-2 font-mono text-[10px] font-black uppercase tracking-widest transition duration-150 cursor-pointer text-center flex items-center justify-center"
                >
                  ПРИЗВАТЬ {boss.image}
                </button>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* CREATE BOSS MODAL/DRAWER BOX */}
      {showAddForm && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-950 border-2 border-purple-500/30 rounded-2xl p-6 shadow-2xl relative"
        >
          <h3 className="text-sm font-mono text-purple-400 uppercase tracking-widest mb-4 font-black">РИТУАЛ ПРИЗЫВА ФИНАНСОВОГО БОССА</h3>
          
          {errorMsg && (
            <div className="bg-rose-950/20 border border-rose-550/40 rounded-xl p-3 text-rose-300 text-xs text-center mb-4">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmitGoal} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono text-purple-400 uppercase tracking-widest mb-1.5 font-bold">Имя Босса (Цели)</label>
                <input
                  type="text"
                  placeholder="Ипотечный Кракен, Авто-Дракон..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-4 py-3 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500/40 transition font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-purple-400 uppercase tracking-widest mb-1.5 font-bold">Общая Сумма Здоровья ({profile.currency})</label>
                <input
                  type="number"
                  min={100}
                  placeholder="Например, 40000"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-4 py-3 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500/40 transition font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono text-purple-450 uppercase tracking-widest mb-1.5 font-bold">Дедлайн (Срок битвы)</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-4 py-3 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500/40 transition font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-purple-450 uppercase tracking-widest mb-1.5 font-bold">Класс сложности босса</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-4 py-3 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500/40 transition font-mono"
                >
                  <option value="easy">Низкий (Крохотный Слайм) • 🪙</option>
                  <option value="medium">Средний (Робо-Драга) • 🤖</option>
                  <option value="hard">Сложный (Кибер-Они) • 👺</option>
                  <option value="raid">Рейд-босс (Неоновый Лорд) • 🐉</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-3">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-400 px-5 py-2.5 rounded-xl font-mono text-xs hover:text-white transition"
              >
                ОТМЕНА
              </button>
              <button
                type="submit"
                className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2.5 rounded-xl font-mono text-xs font-bold font-black tracking-widest transition shadow-[0_4px_15px_rgba(168,85,247,0.3)]"
              >
                ВЫЗВАТЬ НА ДУЭЛЬ!
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* DETAILED GOALS LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {goals.map((g) => {
          const hpPercent = Math.max(0, Math.round((g.bossHp / g.bossMaxHp) * 100));
          const isLosingObj = slashingBossId === g.id;
          
          return (
            <motion.div
              key={g.id}
              animate={isLosingObj ? {
                x: [-10, 10, -10, 10, 0],
                rotate: [-2, 2, -2, 2, 0],
                filter: ['brightness(1.5)', 'brightness(1)']
              } : {}}
              transition={{ duration: 0.5, type: 'tween', ease: 'easeInOut' }}
              className={`cyber-card rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden border-2 ${
                g.isBossDefeated 
                  ? 'border-emerald-500/30 bg-emerald-950/10' 
                  : 'border-zinc-850 hover:border-purple-500/30'
              }`}
            >
              {/* Diff status overlays */}
              <div className="absolute top-2.5 right-2.5 flex space-x-1.5 z-10 font-bold">
                <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${
                    g.difficulty === 'easy' 
                      ? 'bg-sky-950/40 border-sky-500/20 text-sky-400'
                      : g.difficulty === 'medium'
                        ? 'bg-purple-950/40 border-purple-500/20 text-purple-400'
                        : 'bg-rose-950/40 border-rose-500/20 text-rose-450'
                }`}>
                  {g.difficulty.toUpperCase()}
                </span>
                {g.isBossDefeated && (
                  <span className="text-[9px] font-mono bg-emerald-950/50 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 rounded uppercase">
                    Побежден!
                  </span>
                )}
              </div>

              {/* Boss Visual Stage Box */}
              <div className="flex items-center space-x-4 mb-4 select-none">
                <div className={`h-20 w-20 rounded-full flex items-center justify-center bg-zinc-950 border shrink-0 text-5xl relative overflow-hidden group shadow-inner ${
                  g.isBossDefeated ? 'border-emerald-500/30' : 'border-purple-500/20'
                }`}>
                  {/* Cyber Scanner Lines inside avatar */}
                  <div className="absolute inset-0 bg-transparent" />
                  <span className={`block transform transition-transform duration-300 ${g.isBossDefeated ? 'opacity-40 grayscale rotate-12' : 'group-hover:scale-125 animate-bounce'}`}>
                    {g.bossImage}
                  </span>
                  {g.isBossDefeated && (
                    <div className="absolute inset-0 bg-emerald-500/10 flex items-center justify-center">
                      <CheckCircle className="w-8 h-8 text-emerald-400 shadow-md transform scale-110" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-mono text-zinc-550 uppercase tracking-widest font-bold">АКТИВНАЯ ЦЕЛЬ_БОСС</p>
                  <h3 className="text-md font-bold text-zinc-100 truncate">{g.title}</h3>
                  <div className="flex items-center space-x-1.5 mt-1 text-[11px] text-zinc-400 font-mono font-medium">
                    <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                    <span>Срок: {g.deadline}</span>
                  </div>
                </div>
              </div>

              {/* HP Bar visual */}
              <div className="space-y-1.5 mb-5 bg-zinc-950 p-3 rounded-xl border border-zinc-900">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-zinc-400">ПОКАЗАТЕЛЬ СБЕРЕЖЕНИЙ (HP БОССА):</span>
                  <span className={`font-bold ${g.isBossDefeated ? 'text-emerald-400' : 'text-red-400'}`}>
                    {g.bossHp} / {g.bossMaxHp} {profile.currency}
                  </span>
                </div>

                <div className="w-full h-3 bg-zinc-950 rounded-full overflow-hidden p-[1.5px] border border-zinc-850 relative">
                  <motion.div
                    initial={{ width: '100%' }}
                    animate={{ width: `${hpPercent}%` }}
                    className={`h-full rounded-full ${
                      g.isBossDefeated 
                        ? 'bg-emerald-500/70' 
                        : 'hp-gradient shadow-[0_0_15px_rgba(239,68,68,0.5)]'
                    }`}
                    transition={{ duration: 0.8 }}
                  />
                </div>
                
                <div className="flex justify-between text-[10px] font-mono text-zinc-550">
                  <span>СОБРАНО: {g.currentAmount} {profile.currency}</span>
                  <span>{hpPercent}% ОСТАЛОСЬ HP</span>
                </div>
              </div>

              {/* Action strike triggers (Hidden if boss is already dead) */}
              {!g.isBossDefeated ? (
                <div className="space-y-3">
                  {targetBossId === g.id ? (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="flex space-x-2 pt-1.5 border-t border-zinc-850"
                    >
                      <input
                        type="number"
                        min={0}
                        placeholder="Сумма сбережения"
                        value={strikeAmount}
                        onChange={(e) => setStrikeAmount(e.target.value === '' ? '' : Number(e.target.value))}
                        className="flex-1 bg-zinc-950 border border-zinc-850 rounded-lg px-2.5 py-2 text-xs text-zinc-200 font-mono focus:outline-none focus:ring-1 focus:ring-purple-500/40"
                        autoFocus
                      />
                      <button
                        onClick={() => handleStrike(g.id, g.title)}
                        className="bg-purple-600 hover:bg-purple-500 text-white rounded-lg px-3 py-2 text-xs font-mono font-bold hover:shadow-lg transition"
                      >
                        НАНЕСТИ УДАР!
                      </button>
                      <button
                        type="button"
                        onClick={() => setTargetBossId(null)}
                        className="bg-zinc-950 text-zinc-400 border border-zinc-850 rounded-lg px-2.5 py-2 text-xs"
                      >
                        Х
                      </button>
                    </motion.div>
                  ) : (
                    <button
                      onClick={() => setTargetBossId(g.id)}
                      className="w-full bg-zinc-950 hover:bg-zinc-900 border border-pink-500/20 hover:border-pink-500/40 text-purple-400 hover:text-purple-300 rounded-xl py-2.5 font-mono text-xs font-bold transition flex items-center justify-center space-x-2"
                    >
                      <Swords className="w-3.5 h-3.5" />
                      <span>НАНЕСТИ ЦЕЛЕВОЙ УДАР (ПОПОЛНЕНИЕ)</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-xl py-2.5 px-3 text-center text-emerald-400 text-xs font-mono font-bold flex items-center justify-center space-x-2">
                  <span>🏆 БОСС ПОВЕРЖЕН! ПОЧЕТНЫЙ ТРОФЕЙ ОРДЕНА РАЗБЛОКИРОВАН</span>
                </div>
              )}

            </motion.div>
          );
        })}
      </div>

      {/* COMBAT REPORT JOURNAL */}
      <div className="cyber-card rounded-2xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-red-500 to-transparent" />
        <h3 className="text-xs font-mono font-bold text-red-400 uppercase tracking-widest mb-3 font-black">БОРТОВОЙ ЖУРНАЛ СРАЖЕНИЙ (ЛОГИ КВЕСТОВ)</h3>
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-4 h-40 overflow-y-auto space-y-2 font-mono text-[11px] text-zinc-300">
          {combatLog.length === 0 ? (
            <p className="text-zinc-650 italic text-center py-10 uppercase">ЖУРНАЛ КЛИНИКИ БОЕВ ПУСТ. СДЕЛАЙТЕ СВОЙ ВЫЗОВ В ШТАБЕ БОССОВ!</p>
          ) : (
            combatLog.map((log, index) => (
              <div key={index} className="border-b border-zinc-900 pb-1.5 last:border-none">
                <span className="text-red-500 mr-2 font-bold">[БИТВА]</span>
                <span>{log}</span>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
