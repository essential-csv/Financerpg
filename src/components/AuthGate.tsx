/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { KeyRound, Mail, User, ShieldAlert, Sparkles, Loader2, Cpu, Eye, EyeOff } from 'lucide-react';
import { motion } from 'motion/react';

export default function AuthGate() {
  const { login, register } = useGame();
  
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!email.trim() || !password.trim()) {
      setError('Заполните адрес почты и пароль');
      return;
    }
    
    if (!isLogin && !username.trim()) {
      setError('Введите имя пользователя для аккаунта');
      return;
    }

    if (password.length < 6) {
      setError('Пароль должен состоять минимум из 6 символов');
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        await login(email.trim(), password);
      } else {
        await register(email.trim(), password, username.trim());
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Неправильный логин или пароль');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('Этот адрес почты уже зарегистрирован');
      } else if (err.code === 'auth/invalid-email') {
        setError('Некорректный формат электронной почты');
      } else if (err.code === 'auth/operation-not-allowed') {
        setError('Резервный вход по Email/Password отключен в консоли Firebase. Пожалуйста, зайдите в Firebase Console для проекта gen-lang-client-0656525680 -> Authentication -> Sign-in Method и включите провайдер "Email/Password" (Электронная почта/пароль).');
      } else {
        setError(err.message || 'Произошла непредвиденная ошибка при авторизации');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4 relative overflow-hidden selection:bg-purple-500 selection:text-white">
      {/* Background neon grid lines */}
      <div className="absolute inset-0 bg-[radial-gradient(#a855f7_1px,transparent_1px)] bg-[size:32px_32px] opacity-15" />
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-md bg-zinc-900/80 border border-zinc-800 backdrop-blur-md rounded-2xl p-6 shadow-2xl relative z-10 space-y-6"
      >
        {/* Humble Logo / Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-xl bg-purple-650 border border-purple-500 flex items-center justify-center text-2xl font-black text-white shadow-lg shadow-purple-500/20">
            F
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight uppercase italic text-zinc-100">
              Finance<span className="text-purple-500">RPG</span>
            </h1>
            <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-1">
              ЭКОНОМИЧЕСКАЯ ИГРА СИНХРОНИЗАЦИИ
            </p>
          </div>
        </div>

        {/* Tab switch buttons */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-zinc-950 rounded-xl border border-zinc-850">
          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setError(null);
            }}
            className={`py-2 rounded-lg font-mono text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
              isLogin 
                ? 'bg-zinc-900 border border-zinc-800 text-purple-400' 
                : 'text-zinc-500 hover:text-zinc-350 bg-transparent'
            }`}
          >
            <span>🔑</span>
            <span>ВОЙТИ</span>
          </button>
          
          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setError(null);
            }}
            className={`py-2 rounded-lg font-mono text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
              !isLogin 
                ? 'bg-zinc-900 border border-zinc-800 text-purple-400' 
                : 'text-zinc-500 hover:text-zinc-350 bg-transparent'
            }`}
          >
            <span>📝</span>
            <span>РЕГИСТРАЦИЯ</span>
          </button>
        </div>

        {/* Auth form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono text-zinc-400 uppercase font-bold tracking-wider">
                Имя Героя / Игровой ник
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  maxLength={18}
                  placeholder="Например: CyberKnight"
                  required={!isLogin}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-805 hover:border-zinc-700 focus:border-purple-500 rounded-xl pl-10 pr-4 py-3 text-sm text-zinc-150 outline-none transition"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-[11px] font-mono text-zinc-400 uppercase font-bold tracking-wider">
              Электронная почта
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                placeholder="example@cozy.io"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-805 hover:border-zinc-700 focus:border-purple-500 rounded-xl pl-10 pr-4 py-3 text-sm text-zinc-150 outline-none transition"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-mono text-zinc-400 uppercase font-bold tracking-wider flex justify-between">
              <span>Пароль</span>
              {isLogin && (
                <span className="text-[9px] text-zinc-600 hover:text-zinc-500 cursor-not-allowed">
                  Забыли пароль?
                </span>
              )}
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500">
                <KeyRound className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-805 hover:border-zinc-700 focus:border-purple-500 rounded-xl pl-10 pr-10 py-3 text-sm text-zinc-150 outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-550 hover:text-zinc-300 p-0.5"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-red-950/20 border border-red-500/20 rounded-xl text-red-400 text-xs flex items-start space-x-2 font-mono leading-normal"
            >
              <ShieldAlert className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:brightness-110 disabled:opacity-50 font-mono font-black py-3.5 rounded-xl transition duration-200 text-xs tracking-widest flex items-center justify-center space-x-2 select-none active:scale-[0.98]"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>ОБРАБОТКА...</span>
              </>
            ) : (
              <>
                <Cpu className="w-4 h-4" />
                <span>{isLogin ? 'ИНИЦИИРОВАТЬ ВХОД' : 'СОЗДАТЬ АККАУНТ'}</span>
              </>
            )}
          </button>
        </form>

        <div className="border-t border-zinc-800/60 pt-4 text-center font-mono text-[9px] text-zinc-500 space-y-1">
          <p>© {new Date().getFullYear()} FINANCERPG — COZY_CYBERPUNK DEV</p>
          <p className="text-zinc-655 font-bold">ОБЛАЧНАЯ СИНХРОНИЗАЦИЯ ПРОГРЕССА С FIREBASE</p>
        </div>
      </motion.div>
    </div>
  );
}
