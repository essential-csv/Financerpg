/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum TransactionType {
  DEPOSIT = 'deposit',
  ANTI_SPEND = 'anti_spend',
}

export enum QuestType {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
}

export enum QuestStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  EXPIRED = 'expired',
}

export interface Profile {
  username: string;
  monthlyIncome: number;
  currency: string;
  currentXp: number;
  level: number;
  gold: number;
  streakDays: number;
  lastActiveDate: string | null;
  onboarded: boolean;
  inventory?: string[];
}

export interface SavingGoal {
  title: string;
  targetAmount: number;
  currentAmount: number;
  createdAt: string;
  status: 'active' | 'completed' | 'claimed';
}

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  note: string;
  createdAt: string;
  xpReward: number;
  goldReward: number;
}

export interface Goal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  isBossDefeated: boolean;
  bossMaxHp: number;
  bossHp: number;
  bossImage: string; // Emoji character or placeholder name
  difficulty: 'easy' | 'medium' | 'hard' | 'raid';
  deadline: string;
}

export interface Quest {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  rewardXp: number;
  rewardGold: number;
  type: QuestType;
  status: QuestStatus;
  expiresAt: string;
  description: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string;
}

export interface GameState {
  profile: Profile;
  transactions: Transaction[];
  goals: Goal[];
  quests: Quest[];
  achievements: Achievement[];
  activeSavingGoal?: SavingGoal | null;
}
