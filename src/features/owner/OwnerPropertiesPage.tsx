import React, { useState } from 'react';
import {
  PlusCircle,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { PropertyListing, OccupancyStatus } from '../../types/property';
import { Container } from '../../components/ui/Container';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

export interface OwnerPropertiesPageProps {
  properties: PropertyListing[];
  onStatusChange: (propertyId: string, subUnitId: string, newStatus: OccupancyStatus) => void;
  onNavigateTab: (tab: 'dashboard' | 'properties' | 'add-property' | 'inquiries') => void;
}

export const OwnerPropertiesPage: React.FC<OwnerPropertiesPageProps> = ({
  properties,
  onStatusChange,
  onNavigateTab,
}) => {
  // Expanded properties state (by default expand the first property)
  const [expandedPropertyIds, setExpandedPropertyIds] = useState<Record<string, boolean>>(() => {
    return properties.length > 0 ? { [properties[0].id]: true } : {};
  });

  const toggleExpand = (id: string) => {
    setExpandedPropertyIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const getStatusBadge = (status: OccupancyStatus) => {
    switch (status) {
      case 'available':
        return <Badge variant="success">Available</Badge>;
      case 'reserved':
        return <Badge variant="warning">Reserved</Badge>;
      case 'occupied':
        return <Badge variant="info">Occupied</Badge>;
      case 'maintenance':
        return <Badge variant="outline">Maintenance</Badge>;
    }
  };

  return (
    <div className="py-8 space-y-8">
      <Container size="lg">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 tracking-tight">
                My Properties & Inventory Matrix
              </h1>
              <Badge variant="info">{properties.length} Active Listings</Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Hierarchical view of your physical assets. Toggle sub-unit status to manage live vacancies.
            </p>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => onNavigateTab('add-property')}
            leftIcon={<PlusCircle className="h-4 w-4" />}
          >
            Add New Property
          </Button>
        </div>

        {/* Demo Notice Banner */}
        <div className="flex items-center gap-2.5 rounded-xl border border-brand-200 bg-brand-50/70 p-3.5 text-xs text-brand-900">
          <Sparkles className="h-4 w-4 text-brand-600 shrink-0" />
          <span>
            <strong>Inventory Management:</strong> You can toggle any sub-unit status below
            (e.g., from <em>Available</em> to <em>Occupied</em>). Changes update live counts in your active session.
          </span>
        </div>

        {/* Properties List */}
        <div className="space-y-6">
          {properties.map((property) => {
            const isExpanded = !!expandedPropertyIds[property.id];

            return (
              <div
                key={property.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all"
              >
                {/* Property Header Banner */}
                <div
                  onClick={() => toggleExpand(property.id)}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 hover:bg-slate-50/60 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <button
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 transition-colors"
                      aria-label="Expand"
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-5 w-5 text-slate-700" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-slate-400" />
                      )}
                    </button>

                    <div className="h-14 w-14 overflow-hidden rounded-xl bg-slate-100 shrink-0">
                      <img
                        src={property.images[0] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80'}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-bold text-navy-900">{property.title}</h2>
                        {property.isVerified && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            <ShieldCheck className="h-3 w-3 text-emerald-600" />
                            Verified
                          </span>
                        )}
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 uppercase">
                          {property.propertyType}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                        <MapPin className="h-3 w-3 text-slate-400" />
                        <span>
                          {property.locality}, {property.city}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pl-10 md:pl-0">
                    <div className="text-right">
                      <span className="text-xs text-slate-400 block font-medium">Live Vacancy</span>
                      <span className="text-sm font-bold text-navy-900">
                        {property.availableUnits} / {property.totalUnits} Units Vacant
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-slate-400 block font-medium">Starting Rent</span>
                      <span className="text-sm font-bold text-brand-600">
                        ₹{property.monthlyRent.toLocaleString('en-IN')}/mo
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sub-Units Table / Tree Breakdown */}
                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/50 p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Configured Sub-Units & Real-Time Status ({property.subUnits.length})
                      </h3>
                      <span className="text-xs text-slate-400">
                        Select new status to test real-time update
                      </span>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                          <tr>
                            <th className="px-4 py-3">Unit / Bed Name</th>
                            <th className="px-4 py-3">Type</th>
                            <th className="px-4 py-3">Specs / Features</th>
                            <th className="px-4 py-3">Rent</th>
                            <th className="px-4 py-3">Current Status</th>
                            <th className="px-4 py-3">Quick Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                          {property.subUnits.map((unit) => (
                            <tr key={unit.id} className="hover:bg-slate-50/80 transition-colors">
                              <td className="px-4 py-3 font-bold text-navy-900">
                                {unit.name}
                              </td>
                              <td className="px-4 py-3 capitalize text-slate-500">
                                {unit.unitType}
                              </td>
                              <td className="px-4 py-3 text-slate-500">
                                {unit.specs || 'Standard Spec'}
                              </td>
                              <td className="px-4 py-3 font-semibold text-navy-900">
                                ₹{unit.monthlyRent.toLocaleString('en-IN')}/mo
                              </td>
                              <td className="px-4 py-3">
                                {getStatusBadge(unit.status)}
                              </td>
                              <td className="px-4 py-3">
                                <select
                                  value={unit.status}
                                  onChange={(e) =>
                                    onStatusChange(
                                      property.id,
                                      unit.id,
                                      e.target.value as OccupancyStatus
                                    )
                                  }
                                  className="rounded-lg border border-slate-200 bg-white py-1 px-2 text-xs font-medium text-slate-800 focus:border-brand-600 focus:outline-none"
                                >
                                  <option value="available">Set: Available</option>
                                  <option value="reserved">Set: Reserved</option>
                                  <option value="occupied">Set: Occupied</option>
                                  <option value="maintenance">Set: Maintenance</option>
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Container>
    </div>
  );
};
