import React, { useState } from 'react';
import {
  Building2,
  Compass,
  PlusCircle,
  MessageSquare,
  User,
  Menu,
  X,
  ShieldCheck,
  Users,
  LayoutDashboard,
  Layers,
  ArrowLeftRight,
  LogIn,
} from 'lucide-react';
import { AppMode, NavigationTab, NavItem } from '../../types/navigation';
import { useAuth } from '../../features/auth/AuthContext';
import { Container } from '../ui/Container';
import { Button } from '../ui/Button';

export interface HeaderProps {
  currentMode: AppMode;
  activeTab: NavigationTab;
  onNavigate: (tab: NavigationTab) => void;
  onToggleMode: (targetMode: AppMode) => void;
  onOpenOwnerActivation: () => void;
  hasOwnerRole: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentMode,
  activeTab,
  onNavigate,
  onToggleMode,
  onOpenOwnerActivation,
  hasOwnerRole,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, profile, isDemoGuest, isAuthChecking } = useAuth();

  const isAdmin = profile?.account_type === 'ADMIN';
  const canUseOwnerMode =
    hasOwnerRole ||
    isAdmin ||
    (profile?.account_type === 'OWNER' && profile?.verification_status === 'VERIFIED');

  // Seeker Mode Navigation items
  const seekerNavItems: NavItem[] = [
    { id: 'home', label: 'Home', href: '#/home' },
    { id: 'explore', label: 'Explore', href: '#/explore' },
    { id: 'roommates', label: 'Roommates', href: '#/roommates' },
    { id: 'messages', label: 'Messages', href: '#/messages', badge: user ? 2 : undefined },
    { id: 'profile', label: 'Profile', href: '#/profile' },
  ];

  // Owner Mode Navigation items
  const ownerNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', href: '#/owner/dashboard' },
    { id: 'properties', label: 'My Properties', href: '#/owner/properties' },
    { id: 'add-property', label: 'Add Property', href: '#/owner/add-property' },
    { id: 'inquiries', label: 'Inquiries', href: '#/owner/inquiries', badge: 3 },
  ];

  const currentNavItems = currentMode === 'seeker' ? seekerNavItems : ownerNavItems;

  const getIcon = (id: NavigationTab) => {
    switch (id) {
      case 'home':
        return <Building2 className="h-4 w-4" />;
      case 'explore':
        return <Compass className="h-4 w-4" />;
      case 'roommates':
        return <Users className="h-4 w-4" />;
      case 'messages':
      case 'inquiries':
        return <MessageSquare className="h-4 w-4" />;
      case 'profile':
        return <User className="h-4 w-4" />;
      case 'dashboard':
        return <LayoutDashboard className="h-4 w-4" />;
      case 'properties':
        return <Layers className="h-4 w-4" />;
      case 'add-property':
        return <PlusCircle className="h-4 w-4" />;
      default:
        return <Building2 className="h-4 w-4" />;
    }
  };

  const handleTabClick = (tab: NavigationTab) => {
    onNavigate(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <Container size="lg">
        <div className="flex h-16 items-center justify-between">
          {/* Logo & Brand Identity */}
          <div
            className="flex items-center gap-2.5 cursor-pointer select-none group"
            onClick={() => handleTabClick(currentMode === 'seeker' ? 'home' : 'dashboard')}
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm transition-transform group-hover:scale-105 ${
                currentMode === 'owner' ? 'bg-navy-900' : 'bg-brand-600'
              }`}
            >
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-bold tracking-tight text-navy-900">PropSpace</span>
                <span
                  className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold border ${
                    currentMode === 'owner'
                      ? 'bg-navy-50 text-navy-900 border-navy-200'
                      : 'bg-brand-50 text-brand-700 border-brand-100'
                  }`}
                >
                  {currentMode === 'owner' ? 'Owner Hub' : 'Web'}
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 leading-none">
                {currentMode === 'owner' ? 'Property & Inventory Management' : 'Property & Discovery'}
              </p>
            </div>
          </div>

          {/* Mode-Specific Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1">
            {currentNavItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-all ${
                    isActive
                      ? currentMode === 'owner'
                        ? 'bg-navy-100 text-navy-900 shadow-xs'
                        : 'bg-brand-50 text-brand-700 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span
                    className={
                      isActive
                        ? currentMode === 'owner'
                          ? 'text-navy-900'
                          : 'text-brand-600'
                        : 'text-slate-400'
                    }
                  >
                    {getIcon(item.id)}
                  </span>
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={`ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white ${
                        currentMode === 'owner' ? 'bg-navy-900' : 'bg-brand-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action / Auth & Mode Switcher */}
          <div className="hidden sm:flex items-center gap-2.5">
            {isAdmin && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleTabClick('admin')}
                leftIcon={<ShieldCheck className="h-3.5 w-3.5 text-amber-600" />}
              >
                Admin
              </Button>
            )}

            {currentMode === 'seeker' ? (
              <>
                {!isAuthChecking && !user && !isDemoGuest ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleTabClick('login')}
                    leftIcon={<LogIn className="h-3.5 w-3.5" />}
                  >
                    Sign In
                  </Button>
                ) : (
                  (user || isDemoGuest) && (
                    <button
                      onClick={() => handleTabClick('profile')}
                      className="hidden xl:flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-200 transition-colors"
                    >
                      <ShieldCheck
                        className={`h-3.5 w-3.5 ${isDemoGuest ? 'text-amber-600' : 'text-emerald-600'}`}
                      />
                      <span>
                        {isDemoGuest
                          ? 'Demo Guest'
                          : profile?.full_name || user?.email?.split('@')[0]}
                      </span>
                    </button>
                  )
                )}

                {canUseOwnerMode ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onToggleMode('owner')}
                    leftIcon={<ArrowLeftRight className="h-3.5 w-3.5 text-brand-600" />}
                  >
                    Switch to Owner Mode
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={user ? onOpenOwnerActivation : () => handleTabClick('login')}
                    leftIcon={<PlusCircle className="h-3.5 w-3.5" />}
                  >
                    List your property
                  </Button>
                )}
              </>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onToggleMode('seeker')}
                leftIcon={<Compass className="h-3.5 w-3.5 text-brand-600" />}
              >
                Switch to Seeker Mode
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-100 py-3 lg:hidden">
            <div className="space-y-1">
              {currentNavItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleTabClick(item.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                      isActive
                        ? currentMode === 'owner'
                          ? 'bg-navy-100 text-navy-900'
                          : 'bg-brand-50 text-brand-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={
                          isActive
                            ? currentMode === 'owner'
                              ? 'text-navy-900'
                              : 'text-brand-600'
                            : 'text-slate-400'
                        }
                      >
                        {getIcon(item.id)}
                      </span>
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold text-white ${
                          currentMode === 'owner' ? 'bg-navy-900' : 'bg-brand-600'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col gap-2 px-2">
              {!user && !isDemoGuest && (
                <Button
                  size="sm"
                  variant="outline"
                  fullWidth
                  onClick={() => handleTabClick('login')}
                  leftIcon={<LogIn className="h-4 w-4" />}
                >
                  Sign In / Register
                </Button>
              )}

              {currentMode === 'seeker' ? (
                canUseOwnerMode ? (
                  <Button
                    size="sm"
                    variant="outline"
                    fullWidth
                    onClick={() => {
                      onToggleMode('owner');
                      setMobileMenuOpen(false);
                    }}
                    leftIcon={<ArrowLeftRight className="h-4 w-4" />}
                  >
                    Switch to Owner Mode
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="primary"
                    fullWidth
                    onClick={() => {
                      if (user) {
                        onOpenOwnerActivation();
                      } else {
                        handleTabClick('login');
                      }
                      setMobileMenuOpen(false);
                    }}
                    leftIcon={<PlusCircle className="h-4 w-4" />}
                  >
                    List your property
                  </Button>
                )
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  fullWidth
                  onClick={() => {
                    onToggleMode('seeker');
                    setMobileMenuOpen(false);
                  }}
                  leftIcon={<Compass className="h-4 w-4" />}
                >
                  Switch to Seeker Mode
                </Button>
              )}
            </div>
          </div>
        )}
      </Container>
    </header>
  );
};
