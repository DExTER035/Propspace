import React from 'react';
import { Eye, Layers, LogOut } from 'lucide-react';
import { AppMode, NavigationTab } from '../../types/navigation';
import { useAuth } from '../../features/auth/AuthContext';
import { Header } from './Header';
import { Footer } from './Footer';
import { Container } from '../ui/Container';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

export interface AppShellProps {
  currentMode: AppMode;
  activeTab: NavigationTab;
  onNavigate: (tab: NavigationTab) => void;
  onToggleMode: (mode: AppMode) => void;
  onOpenOwnerActivation: () => void;
  onExitDemoGuest: () => void;
  hasOwnerRole: boolean;
  hideChrome?: boolean;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentMode,
  activeTab,
  onNavigate,
  onToggleMode,
  onOpenOwnerActivation,
  onExitDemoGuest,
  hasOwnerRole,
  hideChrome = false,
  children,
}) => {
  const { user, isDemoGuest } = useAuth();

  if (hideChrome) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
        <main className="flex-1 flex items-center justify-center">{children}</main>
      </div>
    );
  }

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

      {!user && isDemoGuest && (
        <div className="border-b border-amber-200 bg-amber-50/90">
          <Container size="lg" className="py-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 text-xs text-amber-900">
                <Badge variant="warning" size="sm">
                  <span className="flex items-center gap-1 font-bold">
                    <Eye className="h-3 w-3" />
                    Demo Preview
                  </span>
                </Badge>
                <span>
                  Guest session using sample data. Saving properties, sending enquiries, and Owner/Admin actions are disabled.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onNavigate('builder-preview')}
                  leftIcon={<Layers className="h-3.5 w-3.5 text-brand-600" />}
                >
                  Preview Property Builder
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={onExitDemoGuest}
                  leftIcon={<LogOut className="h-3.5 w-3.5 text-rose-600" />}
                >
                  Exit Demo / Sign In
                </Button>
              </div>
            </div>
          </Container>
        </div>
      )}

      <main className="flex-1 pb-16">{children}</main>
      <Footer />
    </div>
  );
};
