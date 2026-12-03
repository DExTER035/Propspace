import React, { useState } from 'react';
import {
  Search,
  MapPin,
  Layers,
  Home,
  Store,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Building2,
  Users,
} from 'lucide-react';
import { PropertyCategory, PropertyListing } from '../../types/property';
import { SAMPLE_PROPERTIES } from '../discovery/data/sampleProperties';
import { Container } from '../../components/ui/Container';
import { PropertyCard } from '../../components/ui/PropertyCard';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

export interface HomePageProps {
  onNavigateToExplore: (filters?: {
    category?: PropertyCategory;
    search?: string;
    priceRange?: 'all' | 'under_10k' | '10k_to_25k' | '25k_to_50k' | 'above_50k';
  }) => void;
  onSelectProperty: (property: PropertyListing) => void;
  properties?: PropertyListing[];
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigateToExplore,
  onSelectProperty,
  properties = SAMPLE_PROPERTIES,
}) => {
  const [searchLocation, setSearchLocation] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | PropertyCategory>('all');
  const [selectedBudget, setSelectedBudget] = useState<
    'all' | 'under_10k' | '10k_to_25k' | '25k_to_50k' | 'above_50k'
  >('all');

  // Filter featured properties for home showcase
  const featuredProperties = properties.filter((p) => p.featured || p.id.startsWith('prop-created-'));

  // Category counts
  const pgCount = properties
    .filter((p) => p.propertyType === 'pg')
    .reduce((acc, p) => acc + p.availableUnits, 0);
  const flatCount = properties.filter((p) => p.propertyType === 'residential').length;
  const commCount = properties.filter((p) => p.propertyType === 'commercial').length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigateToExplore({
      search: searchLocation.trim() || undefined,
      category: selectedCategory === 'all' ? undefined : selectedCategory,
      priceRange: selectedBudget,
    });
  };

  return (
    <div className="space-y-16 pb-12">
      {/* 1. Hero Search Section */}
      <section className="relative border-b border-slate-200/80 bg-gradient-to-b from-white via-slate-50/60 to-white py-12 md:py-20">
        <Container size="lg">
          <div className="mx-auto max-w-4xl text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700 border border-brand-200/80 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-brand-600" />
              <span>Granular Real Estate Discovery & Inventory Tracking</span>
            </div>

            <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-navy-900 leading-tight">
              Property Discovery with Granular Structural Precision
            </h1>

            <p className="mx-auto max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
              Find individual PG beds, complete residential apartments, or commercial retail shops.
              Explore real-time sub-unit availability and verified ownership directly.
            </p>

            {/* Comprehensive Multi-Filter Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 rounded-2xl border border-slate-200/90 bg-white p-3 md:p-4 shadow-lg text-left"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Field 1: Location */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900 block pl-1">
                    Location / Landmark
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="e.g. Bangalore, Indiranagar"
                      value={searchLocation}
                      onChange={(e) => setSearchLocation(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand-600"
                    />
                  </div>
                </div>

                {/* Field 2: Property Type */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900 block pl-1">
                    Property Category
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value as 'all' | PropertyCategory)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 px-3 text-xs sm:text-sm text-slate-800 focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand-600"
                  >
                    <option value="all">All Categories</option>
                    <option value="pg">PG & Co-Living (Bed level)</option>
                    <option value="residential">Residential Flats</option>
                    <option value="commercial">Commercial Hubs (Shops/Offices)</option>
                  </select>
                </div>

                {/* Field 3: Budget Range */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-navy-900 block pl-1">
                    Budget Preference
                  </label>
                  <select
                    value={selectedBudget}
                    onChange={(e) =>
                      setSelectedBudget(
                        e.target.value as 'all' | 'under_10k' | '10k_to_25k' | '25k_to_50k' | 'above_50k'
                      )
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 px-3 text-xs sm:text-sm text-slate-800 focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand-600"
                  >
                    <option value="all">Any Budget</option>
                    <option value="under_10k">Under ₹10,000</option>
                    <option value="10k_to_25k">₹10,000 - ₹25,000</option>
                    <option value="25k_to_50k">₹25,000 - ₹50,000</option>
                    <option value="above_50k">Above ₹50,000</option>
                  </select>
                </div>

                {/* Field 4: Search Button */}
                <div className="flex items-end">
                  <Button
                    type="submit"
                    variant="primary"
                    fullWidth
                    size="md"
                    leftIcon={<Search className="h-4 w-4" />}
                  >
                    Search Spaces
                  </Button>
                </div>
              </div>
            </form>

            {/* Quick Filter Tag Links */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-600">Popular Searches:</span>
              <button
                onClick={() => onNavigateToExplore({ search: 'Indiranagar', category: 'pg' })}
                className="rounded-full bg-white px-2.5 py-1 text-slate-600 hover:bg-slate-100 hover:text-brand-600 border border-slate-200 transition-colors"
              >
                Indiranagar PGs
              </button>
              <button
                onClick={() => onNavigateToExplore({ search: 'Whitefield', category: 'residential' })}
                className="rounded-full bg-white px-2.5 py-1 text-slate-600 hover:bg-slate-100 hover:text-brand-600 border border-slate-200 transition-colors"
              >
                Whitefield 3 BHK
              </button>
              <button
                onClick={() => onNavigateToExplore({ category: 'commercial' })}
                className="rounded-full bg-white px-2.5 py-1 text-slate-600 hover:bg-slate-100 hover:text-brand-600 border border-slate-200 transition-colors"
              >
                Retail Shops & Offices
              </button>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Supported Property Categories */}
      <section>
        <Container size="lg" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-navy-900">
                Explore by Property Category
              </h2>
              <p className="text-sm text-slate-500">
                PropSpace natively models complex hierarchical layouts down to individual rentable units.
              </p>
            </div>
            <button
              onClick={() => onNavigateToExplore()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              View all inventory &rarr;
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Category Card 1: PGs */}
            <div
              onClick={() => onNavigateToExplore({ category: 'pg' })}
              className="group rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-brand-300 hover:shadow-md cursor-pointer space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600 border border-brand-100 transition-transform group-hover:scale-110">
                  <Layers className="h-6 w-6" />
                </div>
                <Badge variant="info">{pgCount} Vacant Beds</Badge>
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-navy-900 group-hover:text-brand-600 transition-colors">
                  PGs & Co-Living Spaces
                </h3>
                <p className="text-xs text-slate-500">
                  Floors $\rightarrow$ Rooms $\rightarrow$ Individual Beds
                </p>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Filter by sharing type (single, twin, triple), food plans, AC, and inspect exact bed
                positions before visiting.
              </p>
              <div className="pt-2 flex items-center gap-1 text-xs font-semibold text-brand-600">
                <span>Browse PGs & Co-Living</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Category Card 2: Residential Flats */}
            <div
              onClick={() => onNavigateToExplore({ category: 'residential' })}
              className="group rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md cursor-pointer space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 transition-transform group-hover:scale-110">
                  <Home className="h-6 w-6" />
                </div>
                <Badge variant="success">{flatCount} Available Flats</Badge>
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-navy-900 group-hover:text-emerald-700 transition-colors">
                  Residential Apartments & Flats
                </h3>
                <p className="text-xs text-slate-500">
                  Gated High-Rises $\rightarrow$ Independent Flats
                </p>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Discover 1, 2, and 3 BHK homes with verified ownership proofs, gated community
                amenities, and direct owner terms.
              </p>
              <div className="pt-2 flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <span>Browse Residential Flats</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Category Card 3: Commercial Hubs */}
            <div
              onClick={() => onNavigateToExplore({ category: 'commercial' })}
              className="group rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-amber-300 hover:shadow-md cursor-pointer space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-100 transition-transform group-hover:scale-110">
                  <Store className="h-6 w-6" />
                </div>
                <Badge variant="warning">{commCount} Prime Units</Badge>
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-navy-900 group-hover:text-amber-700 transition-colors">
                  Commercial Shops & Offices
                </h3>
                <p className="text-xs text-slate-500">
                  Complexes $\rightarrow$ Retail Shops & Office Suites
                </p>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Lease high-footfall retail stores, glass frontages, and fully furnished corporate
                workstation suites.
              </p>
              <div className="pt-2 flex items-center gap-1 text-xs font-semibold text-amber-700">
                <span>Browse Commercial Spaces</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. Featured Listings Section */}
      <section>
        <Container size="lg" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold tracking-tight text-navy-900">Featured Properties</h2>
                <Badge variant="info">Verified Highlights</Badge>
              </div>
              <p className="text-sm text-slate-500">
                Curated spaces with verified ownership documents and real-time sub-unit availability.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigateToExplore()}
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
            >
              View All {properties.length} Listings
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onSelect={onSelectProperty}
              />
            ))}
          </div>
        </Container>
      </section>

      {/* 4. Introduction to PropSpace (Why PropSpace) */}
      <section className="border-t border-slate-200/80 bg-white py-14">
        <Container size="lg">
          <div className="mx-auto max-w-3xl text-center space-y-4 mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
              Why PropSpace is Different
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Standard real estate classifieds force every property into a flat 1 BHK or 2 BHK form.
              PropSpace is built from the ground up for modern physical real estate.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="rounded-xl border border-slate-200/80 p-6 space-y-3 bg-slate-50/50">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-white shadow-xs">
                <Building2 className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-navy-900">Dynamic Property Builder</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Whether it is a 30-bed student hostel, a residential high-rise, or a ground-floor retail
                plaza, owners model their exact floor-by-floor structure without duplicate listings.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 p-6 space-y-3 bg-slate-50/50">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-xs">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-navy-900">Document Verification Badge</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Eliminate phantom ads and scam token payments. Landlords upload electricity bills and title
                deeds, reviewed by platform admins before receiving verified trust status.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 p-6 space-y-3 bg-slate-50/50">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-white shadow-xs">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-navy-900">Integrated Roommate Hub</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Find compatible flatmates filtered by lifestyle habits, dietary preferences, and work
                schedules, anchored directly to legitimate property listings.
              </p>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
};
