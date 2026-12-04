import React, { useState, useEffect } from 'react';
import { MessageSquare, Users, ShieldCheck, Loader2 } from 'lucide-react';
import { AppMode, NavigationTab } from '../types/navigation';
import { PropertyCategory, PropertyListing, OccupancyStatus } from '../types/property';
import { SAMPLE_PROPERTIES } from '../features/discovery/data/sampleProperties';
import { useAuth } from '../features/auth/AuthContext';
import { updateActiveModePreference } from '../features/auth/authService';
import { AppShell } from '../components/layout/AppShell';
import { Container } from '../components/ui/Container';
import { Card, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { HomePage } from '../features/home/HomePage';
import { ExplorePage } from '../features/discovery/ExplorePage';
import { PropertyDetailModal } from '../components/ui/PropertyDetailModal';
import { OwnerActivationModal } from '../components/ui/OwnerActivationModal';
import { OwnerDashboard } from '../features/owner/OwnerDashboard';
import { OwnerPropertiesPage } from '../features/owner/OwnerPropertiesPage';
import { DynamicPropertyBuilder } from '../features/property-builder/DynamicPropertyBuilder';
import { AuthPage } from '../features/auth/AuthPage';
import { ProfilePage } from '../features/auth/ProfilePage';
import { ProtectedRoute } from '../features/auth/ProtectedRoute';

export const App: React.FC = () => {
  const { user, profile, isDemoGuest, isAuthChecking, isPasswordRecovery, signOut } = useAuth();

  // UI preference only (NOT an authorization check)
  const [currentMode, setCurrentMode] = useState<AppMode>(() => {
    const saved = localStorage.getItem('propspace_mode');
    return saved === 'owner' ? 'owner' : 'seeker';
  });

  const hasOwnerRole =
    profile?.account_type === 'ADMIN' ||
    (profile?.account_type === 'OWNER' && profile?.verification_status === 'VERIFIED');

  const [activeTab, setActiveTab] = useState<NavigationTab>('home');
  const [isActivationModalOpen, setIsActivationModalOpen] = useState(false);

  const [properties, setProperties] = useState<PropertyListing[]>(() => {
    try {
      const stored = localStorage.getItem('propspace_custom_properties');
      if (stored) {
        const parsed = JSON.parse(stored) as PropertyListing[];
        const customOnly = parsed.filter((cp) => !SAMPLE_PROPERTIES.some((sp) => sp.id === cp.id));
        return [...customOnly, ...SAMPLE_PROPERTIES];
      }
    } catch {
      // fallback
    }
    return SAMPLE_PROPERTIES;
  });

  const [exploreFilters, setExploreFilters] = useState<{
    category?: PropertyCategory;
    search?: string;
    priceRange?: 'all' | 'under_10k' | '10k_to_25k' | '25k_to_50k' | 'above_50k';
  }>({});

  const [selectedProperty, setSelectedProperty] = useState<PropertyListing | null>(null);

  // If Supabase fires PASSWORD_RECOVERY, immediately show the reset-password screen
  useEffect(() => {
    if (isPasswordRecovery) {
      setCurrentMode('seeker');
      setActiveTab('reset-password');
    }
  }, [isPasswordRecovery]);

  // Synchronize navigation state with URL hash for browser history & direct links
  useEffect(() => {
    const handleHashChange = () => {
      const rawHash = window.location.hash;

      // Preserve Supabase OAuth / recovery callback tokens until processed
      if (rawHash.includes('access_token=') || rawHash.includes('type=recovery')) {
        if (rawHash.includes('type=recovery')) {
          setCurrentMode('seeker');
          setActiveTab('reset-password');
        }
        return;
      }

      const hash = rawHash.replace('#/', '').replace('#', '');

      if (hash.startsWith('owner/')) {
        const ownerSubRoute = hash.replace('owner/', '');
        setCurrentMode('owner');
        localStorage.setItem('propspace_mode', 'owner');
        if (
          ownerSubRoute === 'dashboard' ||
          ownerSubRoute === 'properties' ||
          ownerSubRoute === 'add-property' ||
          ownerSubRoute === 'inquiries'
        ) {
          setActiveTab(ownerSubRoute);
        } else {
          setActiveTab('dashboard');
        }
      } else {
        setCurrentMode('seeker');
        localStorage.setItem('propspace_mode', 'seeker');
        if (
          hash === 'explore' ||
          hash === 'builder-preview' ||
          hash === 'roommates' ||
          hash === 'messages' ||
          hash === 'profile' ||
          hash === 'login' ||
          hash === 'register' ||
          hash === 'forgot-password' ||
          hash === 'reset-password' ||
          hash === 'admin'
        ) {
          setActiveTab(hash);
        } else {
          setActiveTab('home');
        }
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleToggleMode = (targetMode: AppMode) => {
    // Prevent non-verified/non-owner users from entering Owner Mode
    if (targetMode === 'owner' && !hasOwnerRole) {
      if (!user) {
        handleNavigate('login');
      } else {
        setIsActivationModalOpen(true);
      }
      return;
    }

    setCurrentMode(targetMode);
    localStorage.setItem('propspace_mode', targetMode);
    if (user) {
      void updateActiveModePreference(user.id, targetMode);
    }

    if (targetMode === 'owner') {
      window.location.hash = '#/owner/dashboard';
      setActiveTab('dashboard');
    } else {
      window.location.hash = '#/home';
      setActiveTab('home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Owner activation modal acknowledgement (does NOT self-promote role in database)
  const handleConfirmActivation = () => {
    setIsActivationModalOpen(false);
    handleNavigate('profile');
  };

  const handleExitDemoGuest = async () => {
    await signOut();
    handleNavigate('login');
  };

  const isAuthRoute =
    activeTab === 'login' ||
    activeTab === 'register' ||
    activeTab === 'forgot-password' ||
    activeTab === 'reset-password';

  // Enforce entry gate once session restoration finishes
  useEffect(() => {
    if (isAuthChecking) return;

    const rawHash = window.location.hash;
    const isOAuthOrRecoveryCallback =
      rawHash.includes('access_token=') ||
      rawHash.includes('type=recovery') ||
      window.location.search.includes('code=');

    if (isPasswordRecovery || rawHash.includes('type=recovery')) {
      setCurrentMode('seeker');
      setActiveTab('reset-password');
      return;
    }

    if (!user && !isDemoGuest && !isAuthRoute && !isOAuthOrRecoveryCallback) {
      setCurrentMode('seeker');
      setActiveTab('login');
      window.location.hash = '#/login';
    }
  }, [isAuthChecking, user, isDemoGuest, isAuthRoute, isPasswordRecovery]);

  const handleNavigate = (tab: NavigationTab | string) => {
    const typedTab = tab as NavigationTab;
    setActiveTab(typedTab);
    if (
      typedTab === 'dashboard' ||
      typedTab === 'properties' ||
      typedTab === 'add-property' ||
      typedTab === 'inquiries'
    ) {
      setCurrentMode('owner');
      window.location.hash = `#/owner/${typedTab}`;
    } else {
      setCurrentMode('seeker');
      window.location.hash = `#/${typedTab}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToExplore = (filters?: {
    category?: PropertyCategory;
    search?: string;
    priceRange?: 'all' | 'under_10k' | '10k_to_25k' | '25k_to_50k' | 'above_50k';
  }) => {
    if (filters) {
      setExploreFilters(filters);
    }
    handleNavigate('explore');
  };

  const handleSaveProperty = (newProperty: PropertyListing) => {
    setProperties((prev) => {
      const updated = [newProperty, ...prev];
      try {
        const customOnly = updated.filter((p) => p.id.startsWith('prop-created-'));
        localStorage.setItem('propspace_custom_properties', JSON.stringify(customOnly));
      } catch {
        // storage quota fallback
      }
      return updated;
    });

    handleNavigate('properties');
  };

  const handleStatusChange = (
    propertyId: string,
    subUnitId: string,
    newStatus: OccupancyStatus
  ) => {
    setProperties((prev) => {
      const updated = prev.map((prop) => {
        if (prop.id !== propertyId) return prop;

        const updatedSubUnits = prop.subUnits.map((unit) => {
          if (unit.id !== subUnitId) return unit;
          return { ...unit, status: newStatus };
        });

        const newAvailableCount = updatedSubUnits.filter((u) => u.status === 'available').length;

        return {
          ...prop,
          subUnits: updatedSubUnits,
          availableUnits: newAvailableCount,
        };
      });

      try {
        const customOnly = updated.filter((p) => p.id.startsWith('prop-created-'));
        localStorage.setItem('propspace_custom_properties', JSON.stringify(customOnly));
      } catch {
        // fallback
      }

      return updated;
    });
  };

  // Prevent Home or protected screens from flashing before Supabase session restoration completes
  if (isAuthChecking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-slate-600 gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
        <p className="text-sm font-medium">Loading PropSpace...</p>
      </div>
    );
  }

  return (
    <AppShell
      currentMode={currentMode}
      activeTab={activeTab}
      onNavigate={handleNavigate}
      onToggleMode={handleToggleMode}
      onOpenOwnerActivation={() => setIsActivationModalOpen(true)}
      onExitDemoGuest={handleExitDemoGuest}
      hasOwnerRole={Boolean(hasOwnerRole)}
      hideChrome={isAuthRoute}
    >
      {/* ============================================================== */}
      {/* SEEKER & PUBLIC ROUTES                                         */}
      {/* ============================================================== */}
      {currentMode === 'seeker' && (
        <>
          {activeTab === 'home' && (
            <HomePage
              properties={properties}
              onNavigateToExplore={handleNavigateToExplore}
              onSelectProperty={setSelectedProperty}
            />
          )}

          {activeTab === 'explore' && (
            <ExplorePage
              properties={properties}
              initialCategory={exploreFilters.category}
              initialSearch={exploreFilters.search}
              initialPriceRange={exploreFilters.priceRange}
              onSelectProperty={setSelectedProperty}
            />
          )}

          {activeTab === 'builder-preview' && (
            <DynamicPropertyBuilder
              previewMode
              onSaveProperty={handleSaveProperty}
              onCancel={() => handleNavigate('home')}
              onSignInRedirect={handleExitDemoGuest}
            />
          )}

          {(activeTab === 'login' ||
            activeTab === 'register' ||
            activeTab === 'forgot-password' ||
            activeTab === 'reset-password') && (
            <AuthPage
              initialView={activeTab}
              onNavigate={(next) => handleNavigate(next)}
            />
          )}

          {activeTab === 'roommates' && (
            <ProtectedRoute
              onRedirectLogin={() => handleNavigate('login')}
              onRedirectHome={() => handleNavigate('home')}
            >
              <Container size="lg" className="py-12">
                <Card className="max-w-xl mx-auto text-center py-12 px-6">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 mb-4">
                    <Users className="h-7 w-7" />
                  </div>
                  <CardTitle className="text-2xl mb-2">Roommates & Co-Living Hub</CardTitle>
                  <CardDescription className="max-w-md mx-auto mb-6">
                    Discover flatmates matching your lifestyle, dietary preferences, and work schedules,
                    anchored directly to legitimate properties.
                  </CardDescription>
                  <Button variant="secondary" onClick={() => handleNavigate('explore')}>
                    Explore Listings
                  </Button>
                </Card>
              </Container>
            </ProtectedRoute>
          )}

          {activeTab === 'messages' && (
            <ProtectedRoute
              onRedirectLogin={() => handleNavigate('login')}
              onRedirectHome={() => handleNavigate('home')}
            >
              <Container size="lg" className="py-12">
                <Card className="max-w-xl mx-auto text-center py-12 px-6">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 mb-4">
                    <MessageSquare className="h-7 w-7" />
                  </div>
                  <CardTitle className="text-2xl mb-2">In-App Direct Inquiries</CardTitle>
                  <CardDescription className="max-w-md mx-auto mb-6">
                    Listing-anchored conversation threads between seekers and property owners.
                  </CardDescription>
                  <Button variant="secondary" onClick={() => handleNavigate('home')}>
                    Return to Home
                  </Button>
                </Card>
              </Container>
            </ProtectedRoute>
          )}

          {activeTab === 'profile' && (
            <ProtectedRoute
              allowDemoGuest
              onRedirectLogin={() => handleNavigate('login')}
              onRedirectHome={() => handleNavigate('home')}
            >
              <ProfilePage
                onNavigateHome={() => handleNavigate('home')}
                onNavigateLogin={() => handleNavigate('login')}
                onNavigateAdmin={() => handleNavigate('admin')}
              />
            </ProtectedRoute>
          )}

          {activeTab === 'admin' && (
            <ProtectedRoute
              allowedRoles={['ADMIN']}
              onRedirectLogin={() => handleNavigate('login')}
              onRedirectHome={() => handleNavigate('home')}
            >
              <Container size="lg" className="py-12">
                <Card className="max-w-xl mx-auto text-center py-12 px-6">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 mb-4">
                    <ShieldCheck className="h-7 w-7" />
                  </div>
                  <CardTitle className="text-2xl mb-2">Admin Verification Queue</CardTitle>
                  <CardDescription className="max-w-md mx-auto mb-6">
                    Authenticated as ADMIN. Owner applications and property verification approvals are restricted to this protected route.
                  </CardDescription>
                  <Button variant="secondary" onClick={() => handleNavigate('profile')}>
                    Back to Profile
                  </Button>
                </Card>
              </Container>
            </ProtectedRoute>
          )}
        </>
      )}

      {/* ============================================================== */}
      {/* OWNER MODE ROUTES (PROTECTED: VERIFIED OWNER OR ADMIN ONLY)    */}
      {/* ============================================================== */}
      {currentMode === 'owner' && (
        <ProtectedRoute
          allowedRoles={['OWNER', 'ADMIN']}
          requireVerifiedOwner
          onRedirectLogin={() => handleNavigate('login')}
          onRedirectHome={() => handleNavigate('home')}
        >
          {activeTab === 'dashboard' && (
            <OwnerDashboard properties={properties} onNavigateTab={(tab) => handleNavigate(tab)} />
          )}

          {activeTab === 'properties' && (
            <OwnerPropertiesPage
              properties={properties}
              onStatusChange={handleStatusChange}
              onNavigateTab={(tab) => handleNavigate(tab)}
            />
          )}

          {activeTab === 'add-property' && (
            <DynamicPropertyBuilder
              onSaveProperty={handleSaveProperty}
              onCancel={() => handleNavigate('dashboard')}
            />
          )}

          {activeTab === 'inquiries' && (
            <Container size="lg" className="py-12">
              <Card className="max-w-xl mx-auto text-center py-12 px-6">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 mb-4">
                  <MessageSquare className="h-7 w-7" />
                </div>
                <CardTitle className="text-2xl mb-2">Inbound Tenant Inquiries</CardTitle>
                <CardDescription className="max-w-md mx-auto mb-6">
                  Manage incoming inquiries from verified seekers anchored to specific beds, flats, and shops.
                </CardDescription>
                <Button variant="secondary" onClick={() => handleNavigate('dashboard')}>
                  Back to Dashboard
                </Button>
              </Card>
            </Container>
          )}
        </ProtectedRoute>
      )}

      <PropertyDetailModal
        property={selectedProperty}
        onClose={() => setSelectedProperty(null)}
        onRequireSignIn={handleExitDemoGuest}
      />

      <OwnerActivationModal
        isOpen={isActivationModalOpen}
        onClose={() => setIsActivationModalOpen(false)}
        onConfirmActivation={handleConfirmActivation}
      />
    </AppShell>
  );
};
