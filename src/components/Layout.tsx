/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { playCoinSound, playLevelUpSound } from '../utils/audio';
import { 
  Coins, 
  Flame, 
  LayoutDashboard, 
  Trophy, 
  Swords, 
  PieChart, 
  Settings as SettingsIcon, 
  Menu, 
  X, 
  Volume2, 
  VolumeX,
  Volume,
  Zap,
  Sparkles,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const SHOP_ITEMS = [
  { id: 'item_elixir', name: 'Зелье Опыта', cost: 100, icon: '🧪', desc: 'Дарует +150 XP питомцу', effect: '+150 XP' },
  { id: 'item_cookie', name: 'Премиум Корм', cost: 50, icon: '🥨', desc: 'Дарует +70 XP питомцу', effect: '+70 XP' },
  { id: 'item_sword', name: 'Меч Прочности', cost: 300, icon: '⚔️', desc: 'Дарует +450 XP питомцу', effect: '+450 XP' },
  { id: 'item_crown', name: 'Корона Силы', cost: 1000, icon: '👑', desc: 'Дарует +1500 XP питомцу', effect: '+1500 XP' },
];

export default function Layout({ children, activeTab, setActiveTab }: LayoutProps) {
  const { 
    profile, 
    triggerLevelUpEffect, 
    setTriggerLevelUpEffect, 
    triggerCoinSound, 
    setTriggerCoinSound,
    buyShopItem
  } = useGame();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [shopError, setShopError] = useState<string | null>(null);
  const [shopSuccess, setShopSuccess] = useState<string | null>(null);

  const handleBuy = (item: typeof SHOP_ITEMS[0]) => {
    const success = buyShopItem(item.id, item.name, item.cost, item.icon, item.effect, 'boost');
    if (success) {
      setShopSuccess(`Куплено ${item.icon}!`);
      setShopError(null);
      setTimeout(() => setShopSuccess(null), 3500);
    } else {
      setShopError(`Мало золота!`);
      setShopSuccess(null);
      setTimeout(() => setShopError(null), 3500);
    }
  };

  // Monitor level up events
  useEffect(() => {
    if (triggerLevelUpEffect) {
      if (!isMuted) {
        playLevelUpSound();
      }
      
      // Auto dim the alert after some seconds
      const timer = setTimeout(() => {
        setTriggerLevelUpEffect(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [triggerLevelUpEffect, isMuted]);

  // Monitor standard transactions
  useEffect(() => {
    if (triggerCoinSound) {
      if (!isMuted) {
        playCoinSound();
      }
      setTriggerCoinSound(false);
    }
  }, [triggerCoinSound, isMuted]);

  const navItems = [
    { id: 'dashboard', label: 'Дашборд', icon: LayoutDashboard, color: 'text-purple-400 font-bold' },
    { id: 'saving_goal', label: 'Цель', icon: Award, color: 'text-sky-400' },
    { id: 'quests', label: 'Квесты', icon: Trophy, color: 'text-yellow-400' },
    { id: 'bosses', label: 'Цели-Боссы', icon: Swords, color: 'text-rose-500' },
    { id: 'analytics', label: 'Аналитика', icon: PieChart, color: 'text-emerald-400' },
    { id: 'settings', label: 'Кабинет Героя', icon: SettingsIcon, color: 'text-purple-400' },
  ];

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row relative selection:bg-purple-500 selection:text-white">
      
      {/* LEVEL UP FANFARE FULL SCREEN FLASH OVERLAY */}
      <AnimatePresence>
        {triggerLevelUpEffect && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-50 flex flex-col items-center justify-center p-6 text-center"
          >
            {/* Cyber glitter lines */}
            <div className="absolute inset-0 bg-[radial-gradient(#a855f7_1px,transparent_1px)] bg-[size:24px_24px] opacity-20" />
            
            <motion.div
              initial={{ scale: 0.3, y: 100 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ duration: 0.8, type: 'spring', bounce: 0.4 }}
              className="max-w-md bg-gradient-to-b from-zinc-900 to-zinc-950 border-2 border-yellow-400 rounded-3xl p-8 shadow-[0_0_80px_rgba(234,179,8,0.3)] relative"
            >
              <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-yellow-450 text-zinc-950 p-4 rounded-full border-4 border-yellow-400 shadow-[0_0_20px_rgba(234,179,8,0.5)] animate-bounce font-black text-3xl">
                🌟
              </div>

              <h2 className="text-3xl font-extrabold tracking-widest bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-500 bg-clip-text text-transparent font-mono mt-4">
                LEVEL UP!
              </h2>
              
              <div className="text-6xl font-black text-yellow-400 font-mono my-4 scale-110">
                Lvl {profile.level}
              </div>

              <p className="text-sm text-zinc-300 font-medium leading-relaxed mb-6">
                Поздравляем, Герой! Ваша финансовая сила возросла. Питомец эволюционирует, а в ваш сундук зачислено дополнительно <span className="text-yellow-400 font-bold">{profile.level * 50} золотых монет</span>!
              </p>

              <div className="space-y-3">
                <div className="bg-zinc-900/80 border border-zinc-800 p-3 rounded-xl flex justify-between items-center text-xs font-mono">
                  <span className="text-zinc-500">БОНУС ЗА УРОВЕНЬ:</span>
                  <span className="text-yellow-400 font-bold flex items-center space-x-1">
                    <Coins className="w-3.5 h-3.5 fill-yellow-400 text-yellow-500" />
                    <span>+{profile.level * 50}G</span>
                  </span>
                </div>
                
                <button
                  onClick={() => setTriggerLevelUpEffect(false)}
                  className="w-full bg-gradient-to-r from-yellow-400 to-amber-500 text-zinc-950 hover:text-white font-mono font-black py-3 rounded-xl transition duration-200 shadow-md hover:shadow-lg active:scale-95 text-xs tracking-wider"
                >
                  ПРИНЯТЬ НАГРАДУ & ВЕРНУТЬСЯ
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SIDEBAR NAVIGATION - DESKTOP ONLY */}
      <aside className="hidden md:flex flex-col w-64 bg-zinc-950 border-r border-zinc-800 shrink-0 select-none">
        
        {/* Sidebar Header Brand area - Styled with Purple/Vibrant Theme */}
        <div className="p-6 border-b border-zinc-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded bg-purple-650 border border-purple-500/50 flex items-center justify-center text-xl font-bold text-white shadow-lg shadow-purple-500/20">
              F
            </div>
            <div>
              <span className="block text-lg font-black tracking-tighter uppercase italic text-zinc-100">
                Finance<span className="text-purple-500">RPG</span>
              </span>
              <span className="block text-[8px] font-mono text-zinc-500 uppercase tracking-widest leading-none">
                ЭБ-ПЛАТФОРМА
              </span>
            </div>
          </div>
        </div>

        {/* Quick parameters ribbon - Mute button remains but cleaner */}
        <div className="px-6 py-4 border-b border-zinc-800/40 flex items-center justify-between text-xs font-mono text-zinc-400">
          <div className="flex items-center space-x-1 text-amber-500">
            <Coins className="w-3.5 h-3.5" />
            <span className="font-bold">{profile.gold}G</span>
          </div>

          <div className="flex items-center space-x-1 text-orange-500 font-bold">
            <Flame className="w-3.5 h-3.5 fill-current" />
            <span className="font-bold">{profile.streakDays} дн.</span>
          </div>

          <button
            onClick={() => setIsMuted(!isMuted)}
            className="text-zinc-500 hover:text-white transition duration-150 p-1 bg-zinc-900 border border-zinc-800 rounded"
            title={isMuted ? 'Включить звук' : 'Выключить звук'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Sidebar Nav Items - Stylized like Vibrant Theme sidebar with purple left borders */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            const IconComponent = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg transition font-mono text-xs font-bold text-left border-l-4 ${
                  isActive 
                    ? 'bg-zinc-900 border-purple-500 text-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.1)]' 
                    : 'text-zinc-400 border-transparent hover:bg-zinc-900/40 hover:text-zinc-200'
                }`}
              >
                <IconComponent className={`w-4 h-4 shrink-0 ${isActive ? 'text-purple-400' : 'text-zinc-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* SHOP BLOCK (МАГАЗИН ПОД КАБИНЕТОМ ГЕРОЯ) */}
        <div className="mx-4 my-2 p-3 bg-zinc-900/60 border border-zinc-900 rounded-xl flex flex-col space-y-2 select-none">
          <div className="flex justify-between items-center border-b border-zinc-850 pb-1">
            <span className="text-[10px] font-mono font-black text-yellow-500 flex items-center space-x-1 uppercase tracking-wider">
              <span>🛒</span>
              <span>Магазин Артефактов</span>
            </span>
            <span className="text-[9px] font-mono text-yellow-405 font-black">
              {profile.gold}G
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 max-h-[110px] overflow-y-auto pr-0.5 custom-scrollbar">
            {SHOP_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => handleBuy(item)}
                className="bg-zinc-950 hover:bg-zinc-900 border border-zinc-850 hover:border-yellow-500/30 p-1.5 rounded-lg flex flex-col items-center justify-center text-center transition active:scale-95 group cursor-pointer"
                title={item.desc}
              >
                <span className="text-lg group-hover:scale-110 transition">{item.icon}</span>
                <span className="text-[8px] font-bold text-zinc-350 truncate max-w-[80px] mt-0.5">{item.name}</span>
                <span className="text-[9px] font-mono font-bold text-yellow-500 mt-0.5">{item.cost}G</span>
              </button>
            ))}
          </div>

          {shopSuccess && (
            <div className="text-[9px] font-mono text-center text-emerald-400 bg-emerald-950/20 border border-emerald-500/20 py-0.5 rounded">
              {shopSuccess}
            </div>
          )}
          {shopError && (
            <div className="text-[9px] font-mono text-center text-red-500 bg-red-950/20 border border-red-500/20 py-0.5 rounded">
              {shopError}
            </div>
          )}
        </div>

        {/* Footer info brand tag */}
        <div className="p-4 border-t border-zinc-800 text-center text-[10px] font-mono text-zinc-600">
          POWERED BY COZY_CYBERPUNK
        </div>
      </aside>

      {/* MOBILE HEADER & BURGER TOGGLE */}
      <header className="md:hidden bg-zinc-950 border-b border-zinc-800 sticky top-0 z-45 px-5 py-4 flex items-center justify-between select-none">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded bg-purple-650 flex items-center justify-center text-sm font-bold text-white shadow">
            F
          </div>
          <span className="text-md font-extrabold tracking-tighter font-mono italic">
            Finance<span className="text-purple-500 font-bold">RPG</span>
          </span>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex bg-zinc-900 border border-zinc-800 rounded-lg p-1 text-[11px] font-mono gap-2 px-2.5 py-1">
            <span className="text-amber-405 font-bold flex items-center space-x-0.5">
              <span>{profile.gold}</span>
              <span className="text-[10px] text-amber-500">G</span>
            </span>
            <span className="text-orange-500 font-bold flex items-center space-x-0.5">
              <span>{profile.streakDays}</span>
              <Flame className="w-3 h-3 fill-orange-500 text-orange-500" />
            </span>
          </div>

          <button
            onClick={() => setIsMuted(!isMuted)}
            className="text-zinc-500 hover:text-white transition duration-150 p-1.5 bg-zinc-900 border border-zinc-800 rounded-md"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1.5 bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-md hover:text-white"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* MOBILE DRAWER */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-zinc-950 border-b border-zinc-800 absolute top-[65px] left-0 w-full z-40 p-4 shadow-2xl space-y-1.5"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              const IconComponent = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-mono font-bold border-l-4 ${
                    isActive 
                      ? 'bg-zinc-900 border-purple-500 text-purple-400' 
                      : 'text-zinc-400 border-transparent hover:bg-zinc-900/40'
                  }`}
                >
                  <IconComponent className={`w-4 h-4 shrink-0 ${isActive ? 'text-purple-400' : 'text-zinc-500'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {/* Mobile Shop Area */}
            <div className="mt-4 p-3 bg-zinc-900 rounded-xl border border-zinc-850">
              <div className="flex justify-between items-center pb-2 mb-2 border-b border-zinc-800">
                <span className="text-xs font-mono font-bold text-yellow-500">🛒 Магазин Артефактов (Мобильный)</span>
                <span className="text-[10px] font-mono font-bold text-zinc-400">{profile.gold}G</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {SHOP_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleBuy(item)}
                    className="bg-zinc-950 p-2 rounded-lg border border-zinc-850 hover:border-yellow-500/20 flex flex-col items-center justify-center text-center cursor-pointer"
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span className="text-[8px] font-sans font-medium text-zinc-400 truncate max-w-full mt-0.5">{item.name}</span>
                    <span className="text-[9px] font-mono font-bold text-yellow-450 mt-0.5">{item.cost}G</span>
                  </button>
                ))}
              </div>
              {shopSuccess && (
                <p className="text-[10px] font-mono text-center text-emerald-400 mt-2">{shopSuccess}</p>
              )}
              {shopError && (
                <p className="text-[10px] font-mono text-center text-red-400 mt-2">{shopError}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CORE DISPLAY WINDOW STAGE */}
      <main className="flex-1 p-4 md:p-6 lg:p-8 max-h-[calc(100vh-65px)] md:max-h-screen overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>

    </div>
  );
}
