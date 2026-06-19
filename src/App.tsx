/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import Onboarding from './components/Onboarding';
import Layout from './components/Layout';
import AuthGate from './components/AuthGate';
import DashboardView from './components/DashboardView';
import QuestsView from './components/QuestsView';
import SavingGoalView from './components/SavingGoalView';
import GoalsView from './components/GoalsView';
import AnalyticsView from './components/AnalyticsView';
import SettingsView from './components/SettingsView';
import { Loader2 } from 'lucide-react';

function GameRouter() {
  const { profile, user, authLoading } = useGame();
  const [activeTab, setActiveTab ] = useState('dashboard');

  // Loading state (retrieving progress from cloud)
  if (authLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
        <span className="text-xs font-mono tracking-widest text-zinc-500 uppercase animate-pulse">
          СИНХРОНИЗАЦИЯ С СЕТЬЮ...
        </span>
      </div>
    );
  }

  // Not signed-in -> AuthGate
  if (!user) {
    return <AuthGate />;
  }

  // If user has not onboarded, serve the Cyber Terminal Onboarding Form
  if (!profile.onboarded) {
    return <Onboarding />;
  }

  // Helper to render current selected tactical tab
  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView setActiveTab={setActiveTab} />;
      case 'saving_goal':
        return <SavingGoalView />;
      case 'quests':
        return <QuestsView />;
      case 'bosses':
        return <GoalsView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView setActiveTab={setActiveTab} />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderActiveView()}
    </Layout>
  );
}

export default function App() {
  return (
    <GameProvider>
      <GameRouter />
    </GameProvider>
  );
}
