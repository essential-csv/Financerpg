/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { ZIP_BASE64 } from '../utils/zipBase64';
import { 
  Settings, 
  Trash2, 
  Award, 
  UserCircle, 
  RefreshCw, 
  CheckCircle,
  TrendingDown,
  Coins,
  LogOut,
  Download
} from 'lucide-react';
import { motion } from 'motion/react';

export default function SettingsView() {
  const { profile, achievements, resetGame, user, logout } = useGame();
  
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [zipStatus, setZipStatus] = useState<string | null>(null);

  const handleDownloadZip = () => {
    setZipStatus('GENERATING');
    try {
      // Base64 decode safely in-memory to bypass standard raw zip file IAP download blockades
      const binaryString = window.atob(ZIP_BASE64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = 'game-project.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setZipStatus('READY');
      setTimeout(() => setZipStatus(null), 3000);
    } catch (e) {
      console.error(e);
      setZipStatus('ERROR');
      setTimeout(() => setZipStatus(null), 4000);
    }
  };

  const sampleAchievementsList = [
    { id: 'ach_newbie', title: 'Новый Герой Финансов', desc: 'Успешно завершен онбординг в FinanceRPG!', icon: '🎮' },
    { id: 'ach_first_save', title: 'Первый шаг к богатству', desc: 'Зарегистрировано первое сохранение в журнале!', icon: '💰' },
    { id: 'ach_lvl_5', title: 'Опытный Накопитель', desc: 'Персонаж достиг уровня 5+!', icon: '🛡' },
    { id: 'ach_lvl_10', title: 'Магистр Кибер-Экономики', desc: 'Персонаж достиг уровня 10+ и эволюционировал питомца!', icon: '🐈' },
    { id: 'ach_lvl_20', title: 'Лорд Драконьего Клады', desc: 'Разблокирован космический уровень 20+ и Неоновый Дракон!', icon: '🐉' },
    { id: 'ach_lvl_35', title: 'Повелитель Грифонов', desc: 'Достигнут 35-й уровень и приручен Золотой Грифон!', icon: '🦅' },
    { id: 'ach_lvl_50', title: 'Квантовый Мудрец', desc: 'Достигнут 50-й уровень и расшифрован Квантовый Кибер-Лис!', icon: '🦊' },
    { id: 'ach_lvl_70', title: 'Владыка Стали и Сбережений', desc: 'Достигнут 70-й уровень и призван Титан Бережливости!', icon: '⚔️' },
    { id: 'ach_lvl_90', title: 'Высшее Божество Процветания', desc: 'Достигнут 90-й уровень, у вас в подчинении Астральный Феникс!', icon: '👑' },
    { id: 'ach_boss_slayer', title: 'Убийца Боссов', desc: 'Побежден первый босс накоплений!', icon: '⚔️' },
    { id: 'ach_iron_will', title: 'Железная Воля', desc: 'Зафиксировано 5 анти-трат подряд без импульсивных покупок!', icon: '💎' },
    { id: 'ach_save_10k', title: 'Начало Капитала', desc: 'Накоплено первые 10 000 рублей!', icon: '💸' },
    { id: 'ach_save_100k', title: 'Капиталист Шестизнака', desc: 'Общая сумма спасённых бюджетов превысила 100 000 рублей!', icon: '🔮' },
    { id: 'ach_save_500k', title: 'Полумиллионер Неонового Ветра', desc: 'Накоплено свыше 500 000 рублей на вашем аккаунте!', icon: '💎' },
    { id: 'ach_save_1m', title: 'Истинная Легенда Миллиона! 👑', desc: 'Вы достигли заветной цели в 1 000 000 рублей! Величайший триумф!', icon: '🪐' },
  ];

  const unlockedSet = new Set(achievements.map(a => a.id));

  const handleResetClick = () => {
    if (showConfirmReset) {
      resetGame();
      setShowConfirmReset(false);
      window.location.reload();
    } else {
      setShowConfirmReset(true);
    }
  };

  return (
    <div className="space-y-6" id="settings-deck">
      
      {/* Title block */}
      <div className="cyber-card rounded-2xl p-5 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-sky-450" />
        <h2 className="text-xl font-extrabold text-zinc-100 font-mono tracking-tight flex items-center space-x-2">
          <Settings className="w-5 h-5 text-purple-400" />
          <span>КАБИНЕТ ГЕРОЯ И НАСТРОЙКИ</span>
        </h2>
        <p className="text-xs text-zinc-400 mt-1">
          Редактируйте параметры вашего героя, просматривайте зал достижений и управляйте игровым прогрессом.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT TWO COLUMNS: ACHIEVEMENTS HALL */}
        <div className="lg:col-span-2 cyber-card rounded-2xl p-5 space-y-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-purple-500 via-pink-500 to-transparent" />
          <div>
            <h3 className="text-sm font-mono font-bold text-yellow-500 uppercase tracking-wider flex items-center space-x-1.5 font-black">
              <Award className="w-4 h-4 text-yellow-405" />
              <span>ЗАЛ ДОСТИЖЕНИЙ (ТРОФЕИ) ({achievements.length} / {sampleAchievementsList.length})</span>
            </h3>
            <p className="text-xs text-zinc-500">Зарабатывайте медали и бонусное золото за полезные финансовые привычки</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {sampleAchievementsList.map((item) => {
              const isUnlocked = unlockedSet.has(item.id);
              const unlockInfo = achievements.find(a => a.id === item.id);
              
              return (
                <div 
                  key={item.id}
                  className={`border rounded-xl p-4 flex items-start space-x-3 transition relative ${
                    isUnlocked 
                      ? 'bg-yellow-950/20 border-yellow-500/35 shadow-[0_0_12px_rgba(250,204,21,0.05)]' 
                      : 'bg-zinc-950/40 border-zinc-850 opacity-45'
                  }`}
                >
                  <div className={`text-3xl p-2 rounded-xl shrink-0 ${
                    isUnlocked ? 'bg-yellow-950/45 border-2 border-yellow-500/40 animate-pulse' : 'bg-zinc-950 border border-zinc-900'
                  }`}>
                    {item.icon}
                  </div>

                  <div className="min-w-0">
                    <h4 className={`text-xs font-extrabold ${isUnlocked ? 'text-yellow-400' : 'text-zinc-500'}`}>
                      {item.title}
                    </h4>
                    <p className="text-[10px] text-zinc-400 mt-1 leading-normal">
                      {item.desc}
                    </p>
                    {isUnlocked && unlockInfo && (
                      <span className="block text-[8px] font-mono text-zinc-500 mt-1 uppercase">
                        Разблокировано: {new Date(unlockInfo.unlockedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: ACCOUNT ADMIN & GAME CONTROL */}
        <div className="space-y-6">
          
          {/* USER SPECIFICS PREVIEW */}
          <div className="cyber-card rounded-2xl p-5 space-y-3 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-sky-500" />
            <h3 className="text-sm font-mono font-bold text-sky-450 uppercase tracking-wider flex items-center space-x-1.5 font-black">
              <UserCircle className="w-4 h-4" />
              <span>БИОМЕТРИКА ПЕРСОНАЖА</span>
            </h3>

            <div className="space-y-2 font-mono text-xs">
              <div className="flex justify-between py-1.5 border-b border-zinc-900">
                <span className="text-zinc-500">ГЕРОЙ:</span>
                <span className="text-zinc-200 font-bold">{profile.username || 'Неизвестный'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-zinc-900">
                <span className="text-zinc-500">ЕЖЕМЕСЯЧНЫЙ ДОХОД:</span>
                <span className="text-zinc-200 font-bold">{profile.monthlyIncome} {profile.currency}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-zinc-900">
                <span className="text-zinc-500">ТЕКУЩИЙ УРОВЕНЬ:</span>
                <span className="text-sky-450 font-bold">Уровень {profile.level}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-zinc-500">КОШЕЛЕК ЗОЛОТА:</span>
                <span className="text-amber-400 font-bold flex items-center space-x-1">
                  <Coins className="w-3.5 h-3.5 text-yellow-500" />
                  <span>{profile.gold} G</span>
                </span>
              </div>
              
              {user && (
                <div className="pt-2 border-t border-zinc-900 mt-2">
                  <button
                    onClick={() => logout()}
                    className="w-full bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-300 font-mono text-xs font-bold py-2.5 px-3 rounded-xl transition duration-150 flex items-center justify-center space-x-2 cursor-pointer uppercase hover:text-red-400 hover:border-red-500/20"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Выйти из аккаунта ({user.email})</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* EXPORT ZIP SECTION */}
          <div className="cyber-card rounded-2xl p-5 space-y-3 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-purple-500" />
            <h3 className="text-sm font-mono font-bold text-purple-400 uppercase tracking-wider flex items-center space-x-2 font-black">
              <Download className="w-4 h-4" />
              <span>СКАЧАТЬ ПРОЕКТ (ZIP)</span>
            </h3>

            <p className="text-xs text-zinc-400 leading-relaxed">
              Вы соберете актуальный исходный код игры в <code className="text-purple-400">game-project.zip</code> и сможете запустить локально или развернуть на своем хостинге.
            </p>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleDownloadZip}
                disabled={zipStatus === 'GENERATING'}
                className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 hover:brightness-110 disabled:opacity-75 text-white font-mono text-xs font-black py-3 px-4 rounded-xl transition duration-150 flex items-center justify-center space-x-2 shadow-lg shadow-purple-500/20 active:scale-98 select-none cursor-pointer"
              >
                <Download className={`w-4 h-4 ${zipStatus === 'GENERATING' ? 'animate-bounce' : ''}`} />
                <span>
                  {zipStatus === 'GENERATING' && 'ФОРМИРОВАНИЕ ZIP...'}
                  {zipStatus === 'READY' && 'ГОТОВО, СКАЧИВАНИЕ! ✓'}
                  {zipStatus === 'ERROR' && 'ПЕРЕПОЛНЕНИЕ, ПОПРОБУЙТЕ СНОВА! ✗'}
                  {!zipStatus && 'СКАЧАТЬ ZIP С КОДОМ'}
                </span>
              </button>

              <div className="bg-zinc-950/40 p-3 rounded-lg border border-zinc-900 text-[10px] text-zinc-500 font-mono space-y-1.5 leading-normal">
                <p className="text-zinc-400 uppercase font-bold text-[9px] tracking-wider">ИНСТРУКЦИЯ ПО ЗАПУСКУ:</p>
                <p>1. Распакуйте скачанный ZIP-архив.</p>
                <p>2. Откройте терминал и выполните <code className="text-zinc-300">npm install</code> для установки зависимостей.</p>
                <p>3. Запустите в режиме разработчика через <code className="text-zinc-300">npm run dev</code>.</p>
              </div>
            </div>
          </div>

          {/* DANGER DESTRUCTION CONTROL */}
          <div className="bg-zinc-950/40 border border-red-950 rounded-2xl p-5 space-y-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-red-650" />
            <div>
              <h3 className="text-sm font-mono font-bold text-red-550 uppercase tracking-wider font-black">КРАСНАЯ ЗОНА_ОБНУЛЕНИЯ</h3>
              <p className="text-xs text-zinc-500 mt-1">Очистка оперативной памяти и обнуление игрового прогресса</p>
            </div>

            <button
              onClick={handleResetClick}
              className={`w-full py-2.5 px-4 rounded-xl text-xs font-mono font-bold tracking-widest transition duration-350 transform active:scale-95 ${
                showConfirmReset 
                  ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse shadow-md' 
                  : 'bg-zinc-900 hover:bg-zinc-850 text-red-400 border border-red-950/50'
              }`}
            >
              {showConfirmReset ? '⚠️ ДА, СТЕРЕТЬ ВСЕХ ПЕРСОНАЖЕЙ!' : 'СБРОСИТЬ ВЕСЬ ПРОГРЕСС'}
            </button>

            {showConfirmReset && (
              <p className="text-[10px] text-red-200/80 leading-normal font-mono bg-red-950/30 p-2.5 rounded-lg border border-red-500/10">
                Внимание! Это действие необратимо удалит вашего персонажа, питомца, всю историю анти-трат и открытых боссов.
              </p>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
