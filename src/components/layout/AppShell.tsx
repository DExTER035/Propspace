import React from 'react';
import { AppMode, NavigationTab } from '../../types/navigation';
import { Header } from './Header';
import { Footer } from './Footer';

export interface AppShellProps {
  currentMode: AppMode;
  activeTab: NavigationTab;
  onNavigate: (tab: NavigationTab) => void;
  onToggleMode: (mode: AppMode) => void;
  onOpenOwnerActivation: () => void;
  hasOwnerRole: boolean;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentMode,
  activeTab,
  onNavigate,
  onToggleMode,
  onOpenOwnerActivation,
  hasOwnerRole,
  children,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50 text-slate-800">
      <Header
        currentMode={currentMode}
        activeTab={activeTab}
        onNavigate={onNavigate}
        onToggleMode={onToggleMode}
        onOpenOwnerActivation={onOpenOwnerActivation}
        hasOwnerRole={hasOwnerRole}
      />
      <main className="flex-1 pb-16">{children}</main>
      <Footer />
    </div>
  );
};
