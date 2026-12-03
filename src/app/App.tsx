import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  User,
  Users,
} from 'lucide-react';
import { AppMode, NavigationTab } from '../types/navigation';
import { PropertyCategory, PropertyListing, OccupancyStatus } from '../types/property';
import { SAMPLE_PROPERTIES } from '../features/discovery/data/sampleProperties';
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

export const App: React.FC = () => {
  // App Mode State: 'seeker' | 'owner' (persisted in localStorage)
  const [currentMode, setCurrentMode] = useState<AppMode>(() => {
    const saved = localStorage.getItem('propspace_mode');
    return saved === 'owner' ? 'owner' : 'seeker';
  });

  // Track if user has unlocked/activated owner capability
  const [hasOwnerRole, setHasOwnerRole] = useState<boolean>(() => {
    return localStorage.getItem('propspace_has_owner_role') === 'true';
  });

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<NavigationTab>('home');

  // Owner activation modal state
  const [isActivationModalOpen, setIsActivationModalOpen] = useState(false);

  // Central Application Properties State (Sample data + custom created properties)
  const [properties, setProperties] = useState<PropertyListing[]>(() => {
    try {
      const stored = localStorage.getItem('propspace_custom_properties');
      if (stored) {
        const parsed = JSON.parse(stored) as PropertyListing[];
        // Filter out any duplicates against SAMPLE_PROPERTIES
        const customOnly = parsed.filter((cp) => !SAMPLE_PROPERTIES.some((sp) => sp.id === cp.id));
        return [...customOnly, ...SAMPLE_PROPERTIES];
      }
    } catch {
      // fallback
    }
    return SAMPLE_PROPERTIES;
  });

  // Explore Filter Parameters passed from Home Page searches
  const [exploreFilters, setExploreFilters] = useState<{
    category?: PropertyCategory;
    search?: string;
    priceRange?: 'all' | 'under_10k' | '10k_to_25k' | '25k_to_50k' | 'above_50k';
  }>({});

  // Active property selected for modal inspection
  const [selectedProperty, setSelectedProperty] = useState<PropertyListing | null>(null);

  // Synchronize navigation state with URL hash for browser history & direct links
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#/', '').replace('#', '');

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
        // Seeker Routes
        setCurrentMode('seeker');
        localStorage.setItem('propspace_mode', 'seeker');
        if (
          hash === 'explore' ||
          hash === 'roommates' ||
          hash === 'messages' ||
          hash === 'profile'
        ) {
          setActiveTab(hash);
        } else {
          setActiveTab('home');
        }
      }
    };

    // Initial sync
    handleHashChange();

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Mode switcher handler
  const handleToggleMode = (targetMode: AppMode) => {
    setCurrentMode(targetMode);
    localStorage.setItem('propspace_mode', targetMode);

    if (targetMode === 'owner') {
      window.location.hash = '#/owner/dashboard';
      setActiveTab('dashboard');
    } else {
      window.location.hash = '#/home';
      setActiveTab('home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Owner activation confirmed
  const handleConfirmActivation = () => {
    setHasOwnerRole(true);
    localStorage.setItem('propspace_has_owner_role', 'true');
    setIsActivationModalOpen(false);
    handleToggleMode('owner');
  };

  // Navigation tab handler
  const handleNavigate = (tab: NavigationTab) => {
    setActiveTab(tab);
    if (
      tab === 'dashboard' ||
      tab === 'properties' ||
      tab === 'add-property' ||
      tab === 'inquiries'
    ) {
      window.location.hash = `#/owner/${tab}`;
    } else {
      window.location.hash = `#/${tab}`;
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

  // Save newly created property from Dynamic Property Builder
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

  // Handle unit occupancy status toggle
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

  return (
    <AppShell
      currentMode={currentMode}
      activeTab={activeTab}
      onNavigate={handleNavigate}
      onToggleMode={handleToggleMode}
      onOpenOwnerActivation={() => setIsActivationModalOpen(true)}
      hasOwnerRole={hasOwnerRole}
    >
      {/* ============================================================== */}
      {/* SEEKER MODE SCREENS                                            */}
      {/* ============================================================== */}
      {currentMode === 'seeker' && (
        <>
          {/* 1. Home Module */}
          {activeTab === 'home' && (
            <HomePage
              properties={properties}
              onNavigateToExplore={handleNavigateToExplore}
              onSelectProperty={setSelectedProperty}
            />
          )}

          {/* 2. Explore Module */}
          {activeTab === 'explore' && (
            <ExplorePage
              properties={properties}
              initialCategory={exploreFilters.category}
              initialSearch={exploreFilters.search}
              initialPriceRange={exploreFilters.priceRange}
              onSelectProperty={setSelectedProperty}
            />
          )}

          {/* 3. Roommate Requests Placeholder */}
          {activeTab === 'roommates' && (
            <Container size="lg" className="py-12">
              <Card className="max-w-xl mx-auto text-center py-12 px-6">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 mb-4">
                  <Users className="h-7 w-7" />
                </div>
                <CardTitle className="text-2xl mb-2">Roommates & Co-Living Hub</CardTitle>
                <CardDescription className="max-w-md mx-auto mb-6">
                  Discover flatmates matching your lifestyle, dietary preferences, and work schedules,
                  anchored directly to legitimate properties. Scheduled for Phase 5.
                </CardDescription>
                <Button variant="secondary" onClick={() => handleNavigate('explore')}>
                  Explore Listings
                </Button>
              </Card>
            </Container>
          )}

          {/* 4. Messages Placeholder */}
          {activeTab === 'messages' && (
            <Container size="lg" className="py-12">
              <Card className="max-w-xl mx-auto text-center py-12 px-6">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 mb-4">
                  <MessageSquare className="h-7 w-7" />
                </div>
                <CardTitle className="text-2xl mb-2">In-App Direct Inquiries</CardTitle>
                <CardDescription className="max-w-md mx-auto mb-6">
                  Listing-anchored conversation threads between seekers and property owners. Scheduled for Phase 4.
                </CardDescription>
                <Button variant="secondary" onClick={() => handleNavigate('home')}>
                  Return to Home
                </Button>
              </Card>
            </Container>
          )}

          {/* 5. Profile Placeholder */}
          {activeTab === 'profile' && (
            <Container size="lg" className="py-12">
              <Card className="max-w-xl mx-auto text-center py-12 px-6">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 mb-4">
                  <User className="h-7 w-7" />
                </div>
                <CardTitle className="text-2xl mb-2">Seeker Profile & Preferences</CardTitle>
                <CardDescription className="max-w-md mx-auto mb-6">
                  Manage your rental preferences, identity credentials, and role settings. Scheduled for Phase 1.
                </CardDescription>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Button variant="secondary" onClick={() => handleNavigate('home')}>
                    Return to Home
                  </Button>
                  <Button variant="primary" onClick={() => setIsActivationModalOpen(true)}>
                    Become an Owner
                  </Button>
                </div>
              </Card>
            </Container>
          )}
        </>
      )}

      {/* ============================================================== */}
      {/* OWNER MODE SCREENS                                             */}
      {/* ============================================================== */}
      {currentMode === 'owner' && (
        <>
          {/* 1. Owner Dashboard */}
          {activeTab === 'dashboard' && (
            <OwnerDashboard properties={properties} onNavigateTab={(tab) => handleNavigate(tab)} />
          )}

          {/* 2. My Properties & Inventory Matrix */}
          {activeTab === 'properties' && (
            <OwnerPropertiesPage
              properties={properties}
              onStatusChange={handleStatusChange}
              onNavigateTab={(tab) => handleNavigate(tab)}
            />
          )}

          {/* 3. Dynamic Property Builder Wizard (Stage 2) */}
          {activeTab === 'add-property' && (
            <DynamicPropertyBuilder
              onSaveProperty={handleSaveProperty}
              onCancel={() => handleNavigate('dashboard')}
            />
          )}

          {/* 4. Owner Inquiries Placeholder */}
          {activeTab === 'inquiries' && (
            <Container size="lg" className="py-12">
              <Card className="max-w-xl mx-auto text-center py-12 px-6">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 mb-4">
                  <MessageSquare className="h-7 w-7" />
                </div>
                <CardTitle className="text-2xl mb-2">Inbound Tenant Inquiries</CardTitle>
                <CardDescription className="max-w-md mx-auto mb-6">
                  Manage incoming inquiries from verified seekers anchored to specific beds, flats, and shops.
                  Full messaging integration will arrive in Phase 4.
                </CardDescription>
                <Button variant="secondary" onClick={() => handleNavigate('dashboard')}>
                  Back to Dashboard
                </Button>
              </Card>
            </Container>
          )}
        </>
      )}

      {/* Property Details Modal (Reusable in both Seeker & Owner views) */}
      <PropertyDetailModal
        property={selectedProperty}
        onClose={() => setSelectedProperty(null)}
      />

      {/* Owner Activation Modal */}
      <OwnerActivationModal
        isOpen={isActivationModalOpen}
        onClose={() => setIsActivationModalOpen(false)}
        onConfirmActivation={handleConfirmActivation}
      />
    </AppShell>
  );
};
