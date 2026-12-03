import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  SlidersHorizontal,
  ShieldCheck,
  RotateCcw,
  Bed,
  Home,
  Store,
  X,
  ArrowUpDown,
} from 'lucide-react';
import {
  PropertyCategory,
  PropertyListing,
  SortOption,
} from '../../types/property';
import { SAMPLE_PROPERTIES } from './data/sampleProperties';
import { Container } from '../../components/ui/Container';
import { PropertyCard } from '../../components/ui/PropertyCard';
import { Button } from '../../components/ui/Button';

export interface ExplorePageProps {
  initialCategory?: PropertyCategory;
  initialSearch?: string;
  initialPriceRange?: 'all' | 'under_10k' | '10k_to_25k' | '25k_to_50k' | 'above_50k';
  onSelectProperty: (property: PropertyListing) => void;
  properties?: PropertyListing[];
}

export const ExplorePage: React.FC<ExplorePageProps> = ({
  initialCategory,
  initialSearch = '',
  initialPriceRange = 'all',
  onSelectProperty,
  properties = SAMPLE_PROPERTIES,
}) => {
  // Filter States
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<'all' | PropertyCategory>(
    initialCategory || 'all'
  );
  const [selectedPriceRange, setSelectedPriceRange] = useState<
    'all' | 'under_10k' | '10k_to_25k' | '25k_to_50k' | 'above_50k'
  >(initialPriceRange);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [selectedGender, setSelectedGender] = useState<'all' | 'male' | 'female'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Sync when initial props change
  useEffect(() => {
    if (initialCategory) setSelectedCategory(initialCategory);
    if (initialSearch !== undefined) setSearchQuery(initialSearch);
    if (initialPriceRange) setSelectedPriceRange(initialPriceRange);
  }, [initialCategory, initialSearch, initialPriceRange]);

  // Reset all filters helper
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedPriceRange('all');
    setVerifiedOnly(false);
    setSelectedGender('all');
    setSortBy('recommended');
  };

  // Filter & Sort Logic
  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      // 1. Search Query (Matches title, city, locality, address, or amenities)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesLocation =
          property.city.toLowerCase().includes(query) ||
          property.locality.toLowerCase().includes(query) ||
          property.address.toLowerCase().includes(query);
        const matchesTitle = property.title.toLowerCase().includes(query);
        const matchesAmenities = property.amenities.some((a) => a.toLowerCase().includes(query));

        if (!matchesLocation && !matchesTitle && !matchesAmenities) {
          return false;
        }
      }

      // 2. Category Filter
      if (selectedCategory !== 'all' && property.propertyType !== selectedCategory) {
        return false;
      }

      // 3. Price Range Filter (Based on base monthlyRent)
      if (selectedPriceRange !== 'all') {
        const rent = property.monthlyRent;
        switch (selectedPriceRange) {
          case 'under_10k':
            if (rent >= 10000) return false;
            break;
          case '10k_to_25k':
            if (rent < 10000 || rent > 25000) return false;
            break;
          case '25k_to_50k':
            if (rent < 25000 || rent > 50000) return false;
            break;
          case 'above_50k':
            if (rent <= 50000) return false;
            break;
        }
      }

      // 4. Verified Only
      if (verifiedOnly && !property.isVerified) {
        return false;
      }

      // 5. Gender Preference (for PGs)
      if (selectedGender !== 'all' && property.propertyType === 'pg') {
        const pref = property.specs.genderPreference;
        if (pref && pref !== 'all' && pref !== 'unisex' && pref !== selectedGender) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      switch (sortBy) {
        case 'price_asc':
          return a.monthlyRent - b.monthlyRent;
        case 'price_desc':
          return b.monthlyRent - a.monthlyRent;
        case 'available_units':
          return b.availableUnits - a.availableUnits;
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'recommended':
        default:
          // Featured listings first, then by date
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  }, [
    searchQuery,
    selectedCategory,
    selectedPriceRange,
    verifiedOnly,
    selectedGender,
    sortBy,
  ]);

  const activeFiltersCount =
    (searchQuery ? 1 : 0) +
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedPriceRange !== 'all' ? 1 : 0) +
    (verifiedOnly ? 1 : 0) +
    (selectedGender !== 'all' ? 1 : 0);

  return (
    <div className="py-8 space-y-8">
      <Container size="lg">
        {/* Page Title & Search Bar */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 tracking-tight">
                Explore Property Listings
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Discover verified PG rooms, residential flats, and commercial properties with live unit vacancies.
              </p>
            </div>

            {/* Mobile Filter Toggle */}
            <div className="flex items-center gap-2 md:hidden">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowMobileFilters(!showMobileFilters)}
                leftIcon={<SlidersHorizontal className="h-4 w-4" />}
              >
                Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
              </Button>
            </div>
          </div>

          {/* Unified Top Search & Filter Bar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              {/* Search text input */}
              <div className="relative flex-1 w-full">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search city, neighborhood, landmark, or amenity (e.g. Indiranagar, Wi-Fi, Whitefield)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-9 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand-600"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Sorting Selector */}
              <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                <ArrowUpDown className="h-4 w-4 text-slate-400 shrink-0" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full sm:w-auto rounded-lg border border-slate-200 bg-slate-50/60 py-2 px-3 text-xs sm:text-sm text-slate-800 font-medium focus:border-brand-600 focus:bg-white focus:outline-none"
                >
                  <option value="recommended">Sort: Recommended</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="available_units">Most Vacant Units</option>
                  <option value="newest">Recently Added</option>
                </select>
              </div>
            </div>

            {/* Quick Category Tab Switcher */}
            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-500 mr-1">Category:</span>
              <button
                onClick={() => setSelectedCategory('all')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${selectedCategory === 'all'
                    ? 'bg-navy-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
              >
                All Spaces ({properties.length})
              </button>

              <button
                onClick={() => setSelectedCategory('pg')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${selectedCategory === 'pg'
                    ? 'bg-brand-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
              >
                <Bed className="h-3.5 w-3.5" />
                PG & Co-Living
              </button>

              <button
                onClick={() => setSelectedCategory('residential')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${selectedCategory === 'residential'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
              >
                <Home className="h-3.5 w-3.5" />
                Residential Flats
              </button>

              <button
                onClick={() => setSelectedCategory('commercial')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${selectedCategory === 'commercial'
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
              >
                <Store className="h-3.5 w-3.5" />
                Commercial Hubs
              </button>

              {/* Price Filter Pill dropdown */}
              <div className="ml-auto flex items-center gap-2">
                <select
                  value={selectedPriceRange}
                  onChange={(e) =>
                    setSelectedPriceRange(
                      e.target.value as 'all' | 'under_10k' | '10k_to_25k' | '25k_to_50k' | 'above_50k'
                    )
                  }
                  className="rounded-lg border border-slate-200 bg-slate-50/60 py-1.5 px-2.5 text-xs font-medium text-slate-700 focus:outline-none"
                >
                  <option value="all">Budget: All</option>
                  <option value="under_10k">Under ₹10,000</option>
                  <option value="10k_to_25k">₹10,000 - ₹25,000</option>
                  <option value="25k_to_50k">₹25,000 - ₹50,000</option>
                  <option value="above_50k">Above ₹50,000</option>
                </select>

                {/* Verified Toggle Button */}
                <button
                  onClick={() => setVerifiedOnly(!verifiedOnly)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition-colors ${verifiedOnly
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                >
                  <ShieldCheck className={`h-3.5 w-3.5 ${verifiedOnly ? 'text-emerald-600' : 'text-slate-400'}`} />
                  Verified Only
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Active Filter Chips & Results Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-navy-900">
              Showing {filteredProperties.length} of {properties.length} listings
            </span>

            {/* Active chips */}
            {searchQuery && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-700">
                "{searchQuery}"
                <X className="h-3 w-3 cursor-pointer hover:text-slate-900" onClick={() => setSearchQuery('')} />
              </span>
            )}

            {selectedCategory !== 'all' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 text-brand-700 border border-brand-200 px-2.5 py-0.5 text-xs font-medium">
                Category: {selectedCategory.toUpperCase()}
                <X className="h-3 w-3 cursor-pointer hover:text-brand-900" onClick={() => setSelectedCategory('all')} />
              </span>
            )}

            {selectedPriceRange !== 'all' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-700">
                Price: {selectedPriceRange.replace('_', ' ')}
                <X className="h-3 w-3 cursor-pointer hover:text-slate-900" onClick={() => setSelectedPriceRange('all')} />
              </span>
            )}

            {verifiedOnly && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 text-xs font-medium">
                Verified Only
                <X className="h-3 w-3 cursor-pointer hover:text-emerald-900" onClick={() => setVerifiedOnly(false)} />
              </span>
            )}
          </div>

          {activeFiltersCount > 0 && (
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
            >
              <RotateCcw className="h-3 w-3" />
              Reset All Filters
            </button>
          )}
        </div>

        {/* Results Grid or Empty State */}
        {filteredProperties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onSelect={onSelectProperty}
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm space-y-4 max-w-lg mx-auto my-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <Search className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-navy-900">No matching properties found</h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
                We couldn't find any listings matching your current filter criteria. Try searching for a different locality (e.g. Indiranagar, Whitefield) or clearing your budget constraints.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={handleResetFilters}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            >
              Clear All Filters
            </Button>
          </div>
        )}
      </Container>
    </div>
  );
};
