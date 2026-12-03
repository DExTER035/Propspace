import React from 'react';
import {
  Building2,
  PlusCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  MessageSquare,
  Bed,
  SlidersHorizontal,
} from 'lucide-react';
import { PropertyListing } from '../../types/property';
import { Container } from '../../components/ui/Container';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

export interface OwnerDashboardProps {
  properties: PropertyListing[];
  onNavigateTab: (tab: 'dashboard' | 'properties' | 'add-property' | 'inquiries') => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  properties,
  onNavigateTab,
}) => {
  // Compute portfolio metrics dynamically from current properties state
  const totalProperties = properties.length;
  const totalUnits = properties.reduce((acc, p) => acc + p.totalUnits, 0);
  const vacantUnits = properties.reduce((acc, p) => acc + p.availableUnits, 0);
  const occupiedUnits = totalUnits - vacantUnits;
  const occupancyRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

  // Sample inbound inquiries
  const sampleInquiries = [
    {
      id: 'inq-1',
      seekerName: 'Aman Sharma',
      propertyTitle: 'Sunrise Executive Co-Living & PG',
      unitName: 'Room 101 — Bed A',
      timestamp: '15 mins ago',
      message: 'Hi Ramesh, is Bed A available for immediate move-in? What are the gate timings?',
      status: 'unread',
    },
    {
      id: 'inq-2',
      seekerName: 'Priya Venkatesh',
      propertyTitle: 'Silver Palm Heights',
      unitName: 'Flat 702 (3 BHK)',
      timestamp: '2 hours ago',
      message: 'Hello, looking to schedule a site visit this Saturday afternoon with family.',
      status: 'unread',
    },
    {
      id: 'inq-3',
      seekerName: 'Karan Mehra (Retail Ops)',
      propertyTitle: 'MG Galleria',
      unitName: 'Shop G-12 (520 sq.ft)',
      timestamp: 'Yesterday',
      message: 'We are expanding our specialty cafe franchise. Can we inspect the electrical load?',
      status: 'read',
    },
  ];

  return (
    <div className="py-8 space-y-8">
      <Container size="lg">
        {/* Header Title & Quick Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 tracking-tight">
                Owner Workspace Dashboard
              </h1>
              <Badge variant="info">Live Portfolio</Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Real-time portfolio overview, hierarchical inventory vacancy, and inbound seeker inquiries.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigateTab('properties')}
              leftIcon={<SlidersHorizontal className="h-4 w-4" />}
            >
              Inventory Matrix
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => onNavigateTab('add-property')}
              leftIcon={<PlusCircle className="h-4 w-4" />}
            >
              Add Property
            </Button>
          </div>
        </div>

        {/* 1. High-Level Metrics Ribbon */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <Card className="p-5 border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Managed Properties
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <Building2 className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-navy-900">{totalProperties}</span>
              <span className="text-xs text-emerald-600 font-semibold">Active Listings</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Updated in real-time</p>
          </Card>

          <Card className="p-5 border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Sub-Units / Beds
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Bed className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-navy-900">{totalUnits}</span>
              <span className="text-xs text-brand-600 font-semibold">{vacantUnits} Vacant</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Configured in Dynamic Builder</p>
          </Card>

          <Card className="p-5 border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Occupancy Rate
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-navy-900">{occupancyRate}%</span>
              <span className="text-xs text-slate-500 font-medium">({occupiedUnits}/{totalUnits} Leased)</span>
            </div>
            <div className="mt-2 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-emerald-500 h-1.5 rounded-full"
                style={{ width: `${occupancyRate}%` }}
              />
            </div>
          </Card>

          <Card className="p-5 border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Pending Inquiries
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <MessageSquare className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-navy-900">2</span>
              <span className="text-xs text-amber-700 font-semibold">Action Required</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Avg response time: 24 mins</p>
          </Card>
        </div>

        {/* 2. Main Dashboard Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
          {/* Left Column (2/3): Managed Properties Quick Status */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-navy-900">Your Managed Inventory</h2>
                <p className="text-xs text-slate-500">
                  Quick occupancy status across your dynamic structures.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigateTab('properties')}
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                Full Inventory Matrix
              </Button>
            </div>

            <div className="space-y-3">
              {properties.map((prop) => (
                <div
                  key={prop.id}
                  onClick={() => onNavigateTab('properties')}
                  className="group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4.5 transition-all hover:border-brand-400 hover:shadow-sm cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="h-14 w-14 overflow-hidden rounded-lg bg-slate-100 shrink-0">
                      <img
                        src={prop.images[0] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80'}
                        alt=""
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-navy-900 group-hover:text-brand-600 transition-colors">
                          {prop.title}
                        </span>
                        {prop.isVerified && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            Verified
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {prop.locality}, {prop.city} •{' '}
                        <span className="capitalize">{prop.propertyType}</span>
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Rent: ₹{prop.monthlyRent.toLocaleString('en-IN')}/mo
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          prop.availableUnits > 0 ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      />
                      {prop.availableUnits} / {prop.totalUnits} Vacant
                    </span>
                    <span className="text-[11px] font-semibold text-brand-600 group-hover:translate-x-0.5 transition-transform">
                      Manage Sub-Units &rarr;
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column (1/3): Inbound Inquiries Feed */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-navy-900">Recent Inquiries</h2>
                <p className="text-xs text-slate-500">Direct leads anchored to units.</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigateTab('inquiries')}
                className="text-xs"
              >
                View All
              </Button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 divide-y divide-slate-100 space-y-3">
              {sampleInquiries.map((inq) => (
                <div
                  key={inq.id}
                  onClick={() => onNavigateTab('inquiries')}
                  className="pt-3 first:pt-0 space-y-1.5 cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-navy-900 group-hover:text-brand-600 transition-colors">
                        {inq.seekerName}
                      </span>
                      {inq.status === 'unread' && (
                        <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {inq.timestamp}
                    </span>
                  </div>

                  <p className="text-[11px] font-semibold text-brand-700 bg-brand-50 px-2 py-0.5 rounded w-fit">
                    {inq.unitName}
                  </p>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    "{inq.message}"
                  </p>
                </div>
              ))}
            </div>

            {/* Quick Add CTA Card */}
            <div className="rounded-xl border border-brand-200 bg-brand-50/60 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-brand-800 text-xs font-bold uppercase tracking-wider">
                <Building2 className="h-4 w-4" />
                <span>Dynamic Property Builder</span>
              </div>
              <h3 className="text-sm font-bold text-navy-900">
                Configure New Real Estate Structure
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Add a new PG, apartment building, or commercial center with multi-floor unit generation.
              </p>
              <Button
                variant="primary"
                size="sm"
                fullWidth
                onClick={() => onNavigateTab('add-property')}
                leftIcon={<PlusCircle className="h-4 w-4" />}
              >
                Launch Builder Wizard
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
};
