/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { 
  User, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  Profile,
  Transaction,
  TransactionType,
  Goal,
  Quest,
  QuestType,
  QuestStatus,
  Achievement,
  GameState,
  SavingGoal
} from '../types';

// XP needed for level: level 1 -> 100 XP, level 2 -> 250 XP, level 3 -> 450 XP, etc.
// Formula: XP_for_next_level = level * 150 + 100
export const getXpNeededForLevel = (level: number): number => {
  return level * 150 + 100;
};

// Pet evolution helper based on level
export interface PetInfo {
  name: string;
  stage: string;
  emoji: string;
  description: string;
  colorClass: string;
}

export const getPetInfo = (level: number): PetInfo => {
  if (level < 3) {
    return {
      name: 'Bit-Nibble',
      stage: 'Cyber Egg (Стадия 1/10)',
      emoji: '🥚',
      description: 'Маленькое цифровое яйцо. Пульсирует в такт транзакциям. Повышайте уровень, чтобы вырастить питомца!',
      colorClass: 'from-pink-500 to-indigo-500',
    };
  } else if (level < 7) {
    return {
      name: 'Cash-Slime',
      stage: 'Монетный Слайм (Стадия 2/10)',
      emoji: '🪙',
      description: 'Слизь из жидкого золота! Пожирает ваши "Анти-траты" и растет не по дням, а по часам.',
      colorClass: 'from-amber-400 to-yellow-600',
    };
  } else if (level < 12) {
    return {
      name: 'Neon-Lynx',
      stage: 'Кибернетическая Рысь (Стадия 3/10)',
      emoji: '🐈',
      description: 'Светодиодная рысь-хранитель вашего бюджета. Ловко ловит избыточные расходы.',
      colorClass: 'from-cyan-400 to-blue-600',
    };
  } else if (level < 18) {
    return {
      name: 'Crypto-Golem',
      stage: 'Экономический Голем (Стадия 4/10)',
      emoji: '🤖',
      description: 'Тяжелый страж с титановой броней. Оберегает ваши сбережения от импульсивных трат и кризисов.',
      colorClass: 'from-rose-500 to-purple-600',
    };
  } else if (level < 25) {
    return {
      name: 'Aurelius',
      stage: 'Неоновый Финансовый Дракон (Стадия 5/10)',
      emoji: '🐉',
      description: 'Высшая экономическая эволюция! Дышит золотым пламенем финансовой свободы.',
      colorClass: 'from-emerald-400 via-teal-500 to-indigo-600',
    };
  } else if (level < 35) {
    return {
      name: 'Golden Gryphon',
      stage: 'Золотой Грифон (Стадия 6/10)',
      emoji: '🦅',
      description: 'Священный грифон, чьи крылья сотканы из золотых нитей сбережений. Приносит удачу во всех накоплениях!',
      colorClass: 'from-yellow-400 via-amber-500 to-orange-500',
    };
  } else if (level < 50) {
    return {
      name: 'Quantum Fox',
      stage: 'Квантовый Кибер-Лис (Стадия 7/10)',
      emoji: '🦊',
      description: 'Квантовый лис, способный проникать сквозь запутанные схемы расходов и возвращать щедрый кэшбэк!',
      colorClass: 'from-sky-400 via-teal-400 to-indigo-500',
    };
  } else if (level < 70) {
    return {
      name: 'Titan of Thrift',
      stage: 'Титан Бережливости (Стадия 8/10)',
      emoji: '⚔️',
      description: 'Великий исполин с несокрушимым щитом благоразумия, блокирующим любые попытки растранжирить капитал.',
      colorClass: 'from-violet-500 via-purple-600 to-pink-600',
    };
  } else if (level < 90) {
    return {
      name: 'Astral Phoenix',
      stage: 'Астральный Феникс Процентов (Стадия 9/10)',
      emoji: '🐦',
      description: 'Птица бесконечного пассивного дохода. Питается процентами на остаток и восстает из пепла любых кризисов!',
      colorClass: 'from-amber-500 via-red-500 to-yellow-400',
    };
  } else {
    return {
      name: 'Lord of Prosperity',
      stage: 'Властелин Абсолютного Процветания (Стадия 10/10) 👑',
      emoji: '👑',
      description: 'Высший божественный уровень финансового сознания! Вы победили соблазны и накопили миллионный капитал!',
      colorClass: 'from-yellow-400 via-orange-400 to-yellow-600 animate-pulse',
    };
  }
};

interface GameContextProps {
  profile: Profile;
  transactions: Transaction[];
  goals: Goal[];
  quests: Quest[];
  achievements: Achievement[];
  activeSavingGoal: SavingGoal | null;
  startSavingGoal: (title: string, targetAmount: number) => void;
  claimSavingGoalReward: () => void;
  buyShopItem: (itemId: string, name: string, cost: number, icon: string, effectText: string, effectType: string) => boolean;
  onboard: (username: string, monthlyIncome: number, currency: string) => void;
  addTransaction: (amount: number, type: TransactionType, note: string) => void;
  createGoal: (title: string, targetAmount: number, deadline: string, difficulty: 'easy' | 'medium' | 'hard' | 'raid') => void;
  attackBoss: (goalId: number | string, amount: number) => void;
  triggerLevelUpEffect: boolean;
  setTriggerLevelUpEffect: (val: boolean) => void;
  resetGame: () => void;
  regenerateQuests: () => void;
  triggerCoinSound: boolean;
  setTriggerCoinSound: (val: boolean) => void;
  user: User | null;
  authLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string, username: string) => Promise<void>;
  logout: () => Promise<void>;
}

const defaultProfile: Profile = {
  username: '',
  monthlyIncome: 0,
  currency: '₽',
  currentXp: 0,
  level: 1,
  gold: 0,
  streakDays: 0,
  lastActiveDate: null,
  onboarded: false,
};

const initialSampleGoals = (currency: string): Goal[] => [
  {
    id: 'g1',
    title: 'Подушка Безопасности',
    targetAmount: 50000,
    currentAmount: 15000,
    isBossDefeated: false,
    bossMaxHp: 50000,
    bossHp: 35000,
    bossImage: '🐙',
    difficulty: 'medium',
    deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 60 days
  },
  {
    id: 'g2',
    title: 'Новый Cyber-Ноутбук',
    targetAmount: 120000,
    currentAmount: 120000,
    isBossDefeated: true,
    bossMaxHp: 120000,
    bossHp: 0,
    bossImage: '🦾',
    difficulty: 'hard',
    deadline: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  }
];

const GameContext = createContext<GameContextProps | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [activeSavingGoal, setActiveSavingGoal] = useState<SavingGoal | null>(null);
  const [triggerLevelUpEffect, setTriggerLevelUpEffect] = useState(false);
  const [triggerCoinSound, setTriggerCoinSound] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Load from Firestore (under active user) or LocalStorage (for guests / fallback)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setAuthLoading(true);
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const docSnap = await getDoc(userDocRef);
          
          if (docSnap.exists()) {
            const data = docSnap.data() as GameState;
            if (data.profile) setProfile(data.profile);
            if (data.transactions) setTransactions(data.transactions);
            if (data.goals) setGoals(data.goals);
            if (data.quests) setQuests(data.quests);
            if (data.achievements) setAchievements(data.achievements);
            if (data.activeSavingGoal !== undefined) setActiveSavingGoal(data.activeSavingGoal);
          } else {
            // Document doesn't exist in Firestore. Let's look for local storage to migrate!
            const savedData = localStorage.getItem('finance_rpg_state');
            if (savedData) {
              try {
                const parsed: GameState = JSON.parse(savedData);
                if (parsed.profile) setProfile(parsed.profile);
                if (parsed.transactions) setTransactions(parsed.transactions);
                if (parsed.goals) setGoals(parsed.goals);
                if (parsed.quests) setQuests(parsed.quests);
                if (parsed.achievements) setAchievements(parsed.achievements);
                if (parsed.activeSavingGoal !== undefined) setActiveSavingGoal(parsed.activeSavingGoal);

                // Instantly upload this local state to Firestore
                await setDoc(userDocRef, parsed);
              } catch (e) {
                console.error('Error migrating local state', e);
              }
            } else {
              // No local data, initialize empty default
              setProfile(defaultProfile);
              setTransactions([]);
              setGoals([]);
              setQuests([]);
              setAchievements([]);
              setActiveSavingGoal(null);
            }
          }
        } catch (error) {
          console.error('Error loading game state from Firestore:', error);
        } finally {
          setAuthLoading(false);
        }
      } else {
        // User logged out
        setProfile(defaultProfile);
        setTransactions([]);
        setGoals([]);
        setQuests([]);
        setAchievements([]);
        setActiveSavingGoal(null);
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Save to LocalStorage & Firestore whenever state changes and user is loaded/logged-in
  useEffect(() => {
    if (user && profile.onboarded) {
      const stateToSave: GameState = {
        profile,
        transactions,
        goals,
        quests,
        achievements,
        activeSavingGoal,
      };
      
      // Save locally as secondary fallback
      localStorage.setItem('finance_rpg_state', JSON.stringify(stateToSave));

      // Push to Firestore asynchronously
      const userDocRef = doc(db, 'users', user.uid);
      setDoc(userDocRef, stateToSave).catch(err => {
        console.error('Error saving state to Firestore:', err);
      });
    } else if (!user && profile.onboarded) {
      // Guest local-saver fallback
      const stateToSave: GameState = {
        profile,
        transactions,
        goals,
        quests,
        achievements,
        activeSavingGoal,
      };
      localStorage.setItem('finance_rpg_state', JSON.stringify(stateToSave));
    }
  }, [profile, transactions, goals, quests, achievements, activeSavingGoal, user]);

  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const register = async (email: string, pass: string, username: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    const initialProfile: Profile = {
      ...defaultProfile,
      username,
    };
    
    // Create new document in firestore for this user with the custom username!
    const userDocRef = doc(db, 'users', userCredential.user.uid);
    await setDoc(userDocRef, {
      profile: initialProfile,
      transactions: [],
      goals: [],
      quests: [],
      achievements: [],
      activeSavingGoal: null,
    });
  };

  const logout = async () => {
    await signOut(auth);
  };

  // Check Daily Streak upon login / app mount
  useEffect(() => {
    if (profile.onboarded && profile.lastActiveDate) {
      const todayString = new Date().toISOString().split('T')[0];
      const lastActive = profile.lastActiveDate;

      if (lastActive !== todayString) {
        const lastActiveDateObj = new Date(lastActive);
        const todayObj = new Date(todayString);
        const diffTime = Math.abs(todayObj.getTime() - lastActiveDateObj.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          // Continuous daily visit
          setProfile(prev => ({
            ...prev,
            streakDays: prev.streakDays + 1,
            lastActiveDate: todayString,
            gold: prev.gold + 10, // Daily bonus gold
          }));
        } else if (diffDays > 1) {
          // Streak broken
          setProfile(prev => ({
            ...prev,
            streakDays: 1, // Reset to 1 for today's login
            lastActiveDate: todayString,
          }));
        }
      }
    } else if (profile.onboarded && !profile.lastActiveDate) {
      setProfile(prev => ({
        ...prev,
        lastActiveDate: new Date().toISOString().split('T')[0],
        streakDays: 1,
      }));
    }
  }, [profile.onboarded]);

  // Handle Level Up & XP gains
  const awardXpAndGold = (xp: number, gold: number, currentProfile: Profile) => {
    let newXp = currentProfile.currentXp + xp;
    let newLevel = currentProfile.level;
    let goldAccumulated = currentProfile.gold + gold;
    let leveledUp = false;

    while (newXp >= getXpNeededForLevel(newLevel)) {
      newXp -= getXpNeededForLevel(newLevel);
      newLevel += 1;
      leveledUp = true;
      goldAccumulated += newLevel * 50; // Level Up Bonus Gold!
    }

    if (leveledUp) {
      setTriggerLevelUpEffect(true);
      // Create system achievements check
      checkAchievementList('LEVEL_UP', newLevel, goldAccumulated);
    }

    return {
      ...currentProfile,
      currentXp: newXp,
      level: newLevel,
      gold: goldAccumulated,
    };
  };

  // Generate standard quests based on pure income
  const generateQuestsForIncome = (income: number, curr: string): Quest[] => {
    const dailyTarget = Math.max(100, Math.round(income * 0.002));
    const weeklyTarget = Math.max(1000, Math.round(income * 0.03));
    const monthlyTarget = Math.max(5000, Math.round(income * 0.15));

    const today = new Date();
    
    // Daily expires at end of today
    const endOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59).toISOString();
    // Weekly expires in 7 days
    const endOfWeekly = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
    // Monthly expires at end of current month
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59).toISOString();

    return [
      {
        id: 'q_daily',
        title: 'Ежедневная тренировка бережливости',
        description: `Сделайте любую «Анти-трату» или отложите часть бюджета в размере ${dailyTarget} ${curr} сегодня.`,
        targetAmount: dailyTarget,
        currentAmount: 0,
        rewardXp: 80,
        rewardGold: 15,
        type: QuestType.DAILY,
        status: QuestStatus.ACTIVE,
        expiresAt: endOfToday,
      },
      {
        id: 'q_weekly',
        title: 'Еженедельный Забег Сбережений',
        description: `Нанесите урон финансовым боссам или отложите ${weeklyTarget} ${curr} за 7 дней.`,
        targetAmount: weeklyTarget,
        currentAmount: 0,
        rewardXp: 350,
        rewardGold: 80,
        type: QuestType.WEEKLY,
        status: QuestStatus.ACTIVE,
        expiresAt: endOfWeekly,
      },
      {
        id: 'q_monthly',
        title: '🔥 Главный Гвест Месяца: Экономический Триумф',
        description: `Достигните рекомендуемой нормы накоплений в размере ${monthlyTarget} ${curr} (15% от дохода за месяц).`,
        targetAmount: monthlyTarget,
        currentAmount: 0,
        rewardXp: 1200,
        rewardGold: 300,
        type: QuestType.MONTHLY,
        status: QuestStatus.ACTIVE,
        expiresAt: endOfMonth,
      }
    ];
  };

  // Regeneration helper
  const regenerateQuests = () => {
    if (!profile.onboarded) return;
    const cleanNewQuests = generateQuestsForIncome(profile.monthlyIncome, profile.currency);
    setQuests(cleanNewQuests);
  };

  // Check achievements after events
  const checkAchievementList = (triggerType: string, value: any, updatedGold?: number) => {
    setAchievements(prev => {
      const newAchievements = [...prev];
      const ids = new Set(prev.map(a => a.id));

      const addAchievement = (id: string, title: string, desc: string, icon: string) => {
        if (!ids.has(id)) {
          newAchievements.push({
            id,
            title,
            description: desc,
            icon,
            unlockedAt: new Date().toISOString(),
          });
        }
      };

      if (triggerType === 'FIRST_SAVE') {
        addAchievement('ach_first_save', 'Первый шаг к богатству', 'Сделано первое успешное отчисление или анти-трата!', '💰');
      }
      if (triggerType === 'LEVEL_UP') {
        const lvl = value as number;
        if (lvl >= 5) {
          addAchievement('ach_lvl_5', 'Опытный Накопитель', 'Достигнут 5-й уровень!', '🛡️');
        }
        if (lvl >= 10) {
          addAchievement('ach_lvl_10', 'Магистр Кибер-Экономики', 'Достигнут 10-й уровень и эволюция Neon-Lynx!', '🐈');
        }
        if (lvl >= 20) {
          addAchievement('ach_lvl_20', 'Лорд Драконьего Клада', 'Разблокирован космический уровень 20+ и Неоновый Дракон!', '🐉');
        }
        if (lvl >= 35) {
          addAchievement('ach_lvl_35', 'Повелитель Грифонов', 'Достигнут 35-й уровень и приручен Золотой Грифон!', '🦅');
        }
        if (lvl >= 50) {
          addAchievement('ach_lvl_50', 'Квантовый Мудрец', 'Достигнут 50-й уровень и расшифрован Квантовый Кибер-Лис!', '🦊');
        }
        if (lvl >= 70) {
          addAchievement('ach_lvl_70', 'Владыка Стали и Сбережений', 'Достигнут 70-й уровень и призван Титан Бережливости!', '⚔️');
        }
        if (lvl >= 90) {
          addAchievement('ach_lvl_90', 'Высшее Божество Процветания', 'Достигнут 90-й уровень, у вас в подчинении Астральный Феникс!', '👑');
        }
      }
      if (triggerType === 'BORE_BOSS') {
        addAchievement('ach_boss_slayer', 'Убийца Боссов', 'Побежден первый босс финансовой цели!', '⚔️');
      }
      if (triggerType === 'ANTI_SPEND_COMBO') {
        const isAnti = value as number;
        if (isAnti >= 5) {
          addAchievement('ach_iron_will', 'Железная Воля', 'Записано 5 анти-трат! Вы защищены от импульсивных трат.', '💎');
        }
      }
      if (triggerType === 'TOTAL_SAVED') {
        const saved = value as number;
        if (saved >= 10000) {
          addAchievement('ach_save_10k', 'Начало Капитала', 'Накоплено первые 10 000 рублей!', '💸');
        }
        if (saved >= 100000) {
          addAchievement('ach_save_100k', 'Капиталист Шестизнака', 'Общая сумма спасённых бюджетов превысила 100 000 рублей!', '🔮');
        }
        if (saved >= 500000) {
          addAchievement('ach_save_500k', 'Полумиллионер Неонового Ветра', 'Накоплено свыше 500 000 рублей на пути к вершине!', '💎');
        }
        if (saved >= 1000000) {
          addAchievement('ach_save_1m', 'Истинная Легенда Миллиона! 👑', 'Вы достигли заветной цели в 1 000 000 рублей! Вы легендарный мастер финансов!', '🪐');
        }
      }

      return newAchievements;
    });
  };

  // Onboarding action
  const onboard = (username: string, monthlyIncome: number, currency: string) => {
    const freshProfile: Profile = {
      username,
      monthlyIncome,
      currency,
      currentXp: 0,
      level: 1,
      gold: 50, // Starting gold
      streakDays: 1,
      lastActiveDate: new Date().toISOString().split('T')[0],
      onboarded: true,
    };

    const initialQuests = generateQuestsForIncome(monthlyIncome, currency);
    const initialGoalsList = initialSampleGoals(currency);

    setProfile(freshProfile);
    setQuests(initialQuests);
    setGoals(initialGoalsList);
    setTransactions([]);
    setAchievements([
      {
        id: 'ach_newbie',
        title: 'Новый Герой Финансов',
        description: 'Успешно завершен онбординг в FinanceRPG!',
        icon: '🎮',
        unlockedAt: new Date().toISOString(),
      }
    ]);

    localStorage.setItem('finance_rpg_state', JSON.stringify({
      profile: freshProfile,
      transactions: [],
      goals: initialGoalsList,
      quests: initialQuests,
      achievements: [
        {
          id: 'ach_newbie',
          title: 'Новый Герой Финансов',
          description: 'Успешно завершен онбординг в FinanceRPG!',
          icon: '🎮',
          unlockedAt: new Date().toISOString(),
        }
      ]
    }));
  };

  // Deposit/Anti-spend transaction logic
  const addTransaction = (amount: number, type: TransactionType, note: string) => {
    if (amount <= 0) return;

    // Trigger sonic splash dynamic variable
    setTriggerCoinSound(true);

    // XP Math
    // Deposit gives 1 XP per capital/10 units of money, Anti-spend is crucial (rewards double XP + Gold reward)
    // Formula: Anti-spend is XP = amount * 0.2 + 50. Deposit: XP = amount * 0.1
    const isAnti = type === TransactionType.ANTI_SPEND;
    const xpReward = Math.round(isAnti ? (amount * 0.3 + 40) : (amount * 0.1 + 10));
    const goldReward = Math.round(isAnti ? (amount * 0.15 + 10) : (amount * 0.05 + 5));

    const newTx: Transaction = {
      id: Math.random().toString(36).substring(2, 9),
      amount,
      type,
      note: note || (isAnti ? 'Анти-трата расходов' : 'Пополнение запасов'),
      createdAt: new Date().toISOString(),
      xpReward,
      goldReward,
    };

    setTransactions(prev => [newTx, ...prev]);

    // Contribute to active saving goal automatically
    if (activeSavingGoal && activeSavingGoal.status === 'active') {
      setActiveSavingGoal(curr => {
        if (!curr) return null;
        const newAmt = Math.min(curr.targetAmount, curr.currentAmount + amount);
        const completed = newAmt >= curr.targetAmount;
        return {
          ...curr,
          currentAmount: newAmt,
          status: completed ? 'completed' : 'active',
        };
      });
    }

    // Update Profile status
    setProfile(currProfile => {
      const updatedProfile = awardXpAndGold(xpReward, goldReward, currProfile);
      return updatedProfile;
    });

    // Update Quests progress
    setQuests(prevQuests =>
      prevQuests.map(q => {
        if (q.status === QuestStatus.ACTIVE) {
          const addedAmt = q.currentAmount + amount;
          const isComplete = addedAmt >= q.targetAmount;
          
          if (isComplete) {
            // Instantly reward Quest Gold and Quest XP
            setProfile(curr => awardXpAndGold(q.rewardXp, q.rewardGold, curr));
            return {
              ...q,
              currentAmount: q.targetAmount,
              status: QuestStatus.COMPLETED,
            };
          }
          return {
            ...q,
            currentAmount: addedAmt,
          };
        }
        return q;
      })
    );

    // If an active "Boss/Goal" exists, direct part of amount to the highest priority active Boss's health, or user will target specific Boss
    setGoals(prevGoals => {
      // Find first non-defeated Goal and apply damage automatically
      let damagedAlready = false;
      return prevGoals.map(g => {
        if (!g.isBossDefeated && !damagedAlready) {
          damagedAlready = true;
          const newAmt = Math.min(g.targetAmount, g.currentAmount + amount);
          const newHp = Math.max(0, g.bossMaxHp - newAmt);
          const defeatedNow = newHp <= 0;

          if (defeatedNow) {
            // Reward Boss Slayer gold & XP
            setProfile(curr => awardXpAndGold(500, 150, curr));
            checkAchievementList('BORE_BOSS', g.title);
          }

          return {
            ...g,
            currentAmount: newAmt,
            bossHp: newHp,
            isBossDefeated: defeatedNow,
          };
        }
        return g;
      });
    });

    // Achievement Checks
    checkAchievementList('FIRST_SAVE', true);
    if (isAnti) {
      const antiCount = transactions.filter(t => t.type === TransactionType.ANTI_SPEND).length + 1;
      checkAchievementList('ANTI_SPEND_COMBO', antiCount);
    }

    // Cumulative total saving check
    const currentTotalSaved = transactions.reduce((acc, curr) => acc + curr.amount, 0) + amount;
    checkAchievementList('TOTAL_SAVED', currentTotalSaved);
  };

  // Add specific custom Goal
  const createGoal = (
    title: string,
    targetAmount: number,
    deadline: string,
    difficulty: 'easy' | 'medium' | 'hard' | 'raid'
  ) => {
    let bossEmoji = '🐙';
    if (difficulty === 'easy') bossEmoji = ' slime 🪙';
    else if (difficulty === 'medium') bossEmoji = '🤖';
    else if (difficulty === 'hard') bossEmoji = '👺';
    else bossEmoji = '🐉';

    const newGoal: Goal = {
      id: Math.random().toString(36).substring(2, 9),
      title,
      targetAmount,
      currentAmount: 0,
      isBossDefeated: false,
      bossMaxHp: targetAmount,
      bossHp: targetAmount,
      bossImage: bossEmoji,
      difficulty,
      deadline: deadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    };

    setGoals(prev => [newGoal, ...prev]);
  };

  // Hit custom Selected Boss directly with budget
  const attackBoss = (goalId: number | string, amount: number) => {
    if (amount <= 0) return;
    setTriggerCoinSound(true);

    const xpReward = Math.round(amount * 0.1 + 10);
    const goldReward = Math.round(amount * 0.05 + 5);

    setProfile(curr => awardXpAndGold(xpReward, goldReward, curr));

    setTransactions(prev => [
      {
        id: Math.random().toString(36).substring(2, 9),
        amount,
        type: TransactionType.DEPOSIT,
        note: `Борьба с Боссом: ${amount} на сохранение`,
        createdAt: new Date().toISOString(),
        xpReward,
        goldReward,
      },
      ...prev
    ]);

    // Contribute to active saving goal automatically
    if (activeSavingGoal && activeSavingGoal.status === 'active') {
      setActiveSavingGoal(curr => {
        if (!curr) return null;
        const newAmt = Math.min(curr.targetAmount, curr.currentAmount + amount);
        const completed = newAmt >= curr.targetAmount;
        return {
          ...curr,
          currentAmount: newAmt,
          status: completed ? 'completed' : 'active',
        };
      });
    }

    setGoals(prev =>
      prev.map(g => {
        if (g.id === goalId && !g.isBossDefeated) {
          const newAmt = Math.min(g.targetAmount, g.currentAmount + amount);
          const newHp = Math.max(0, g.bossMaxHp - newAmt);
          const isDefeated = newHp <= 0;

          if (isDefeated) {
            setProfile(curr => awardXpAndGold(600, 200, curr));
            checkAchievementList('BORE_BOSS', g.title);
          }

          return {
            ...g,
            currentAmount: newAmt,
            bossHp: newHp,
            isBossDefeated: isDefeated,
          };
        }
        return g;
      })
    );

    // Cumulative total saving check
    const currentTotalSaved = transactions.reduce((acc, curr) => acc + curr.amount, 0) + amount;
    checkAchievementList('TOTAL_SAVED', currentTotalSaved);
    checkAchievementList('FIRST_SAVE', true);
  };

  // Start new tactical goal
  const startSavingGoal = (title: string, targetAmount: number) => {
    setActiveSavingGoal({
      title,
      targetAmount,
      currentAmount: 0,
      createdAt: new Date().toISOString(),
      status: 'active',
    });
  };

  // Claim finished goal reward
  const claimSavingGoalReward = () => {
    if (!activeSavingGoal || activeSavingGoal.status !== 'completed') return;

    // Calculate XP: 15% of target amount, Gold: 8% of target amount
    const xpReward = Math.round(activeSavingGoal.targetAmount * 0.15 + 50);
    const goldReward = Math.round(activeSavingGoal.targetAmount * 0.08 + 20);

    setProfile(curr => {
      const updatedProfile = awardXpAndGold(xpReward, goldReward, curr);
      return updatedProfile;
    });

    setTransactions(prev => [
      {
        id: Math.random().toString(36).substring(2, 9),
        amount: activeSavingGoal.targetAmount,
        type: TransactionType.DEPOSIT,
        note: `Финансовая цель достигнута: "${activeSavingGoal.title}"! 🎉`,
        createdAt: new Date().toISOString(),
        xpReward,
        goldReward,
      },
      ...prev
    ]);

    setActiveSavingGoal(null);
  };

  // Shop item purchase with Gold
  const buyShopItem = (itemId: string, name: string, cost: number, icon: string, effectText: string, effectType: string): boolean => {
    if (profile.gold < cost) return false;

    // Deduct gold and add item to inventory
    setProfile(curr => {
      const currentInventory = curr.inventory || [];
      const updatedInventory = [...currentInventory, itemId];
      
      // Award dynamic XP for buying items from shop
      let xpAward = Math.round(cost * 0.5); // 50% of cost is XP
      
      const nextProfile = {
        ...curr,
        gold: curr.gold - cost,
        inventory: updatedInventory,
      };

      return awardXpAndGold(xpAward, 0, nextProfile);
    });

    // Save transaction list entry
    setTransactions(prev => [
      {
        id: Math.random().toString(36).substring(2, 9),
        amount: 0,
        type: TransactionType.DEPOSIT,
        note: `Куплено в Магазине: ${icon} ${name} (Эффект: ${effectText})`,
        createdAt: new Date().toISOString(),
        xpReward: Math.round(cost * 0.5),
        goldReward: 0,
      },
      ...prev
    ]);

    return true;
  };

  // Reset core data
  const resetGame = () => {
    setProfile(defaultProfile);
    setTransactions([]);
    setGoals([]);
    setQuests([]);
    setAchievements([]);
    setActiveSavingGoal(null);
    localStorage.removeItem('finance_rpg_state');
  };

  return (
    <GameContext.Provider
      value={{
        profile,
        transactions,
        goals,
        quests,
        achievements,
        activeSavingGoal,
        startSavingGoal,
        claimSavingGoalReward,
        buyShopItem,
        onboard,
        addTransaction,
        createGoal,
        attackBoss,
        triggerLevelUpEffect,
        setTriggerLevelUpEffect,
        resetGame,
        regenerateQuests,
        triggerCoinSound,
        setTriggerCoinSound,
        user,
        authLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
