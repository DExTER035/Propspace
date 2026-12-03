import React from 'react';
import {
  MapPin,
  ShieldCheck,
  Bed,
  Home,
  Store,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';
import { PropertyListing } from '../../types/property';
import { Badge } from './Badge';

export interface PropertyCardProps {
  property: PropertyListing;
  onSelect?: (property: PropertyListing) => void;
  className?: string;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onSelect,
  className = '',
}) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getCategoryConfig = (type: PropertyListing['propertyType']) => {
    switch (type) {
      case 'pg':
        return {
          label: 'PG & Co-Living',
          badgeVariant: 'info' as const,
          icon: <Bed className="h-3.5 w-3.5 text-brand-600" />,
          unitLabel: 'bed',
        };
      case 'residential':
        return {
          label: 'Residential Flat',
          badgeVariant: 'success' as const,
          icon: <Home className="h-3.5 w-3.5 text-emerald-600" />,
          unitLabel: 'mo',
        };
      case 'commercial':
        return {
          label: 'Commercial Space',
          badgeVariant: 'warning' as const,
          icon: <Store className="h-3.5 w-3.5 text-amber-600" />,
          unitLabel: 'mo',
        };
    }
  };

  const category = getCategoryConfig(property.propertyType);

  return (
    <article
      onClick={() => onSelect && onSelect(property)}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg cursor-pointer ${className}`}
    >
      {/* Property Thumbnail Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          src={property.images[0] || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80'}
          alt={property.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <Badge variant={category.badgeVariant} className="bg-white/95 shadow-xs backdrop-blur-sm">
            <span className="flex items-center gap-1 text-[11px] font-semibold">
              {category.icon}
              {category.label}
            </span>
          </Badge>
          {property.isVerified && (
            <Badge variant="success" className="bg-white/95 shadow-xs backdrop-blur-sm">
              <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Verified
              </span>
            </Badge>
          )}
        </div>

        {/* Vacancy Indicator Pill */}
        <div className="absolute bottom-3 right-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-navy-900/80 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
            <span className={`h-1.5 w-1.5 rounded-full ${property.availableUnits > 0 ? 'bg-emerald-400' : 'bg-rose-400'}`} />
            {property.availableUnits > 0
              ? `${property.availableUnits} unit${property.availableUnits > 1 ? 's' : ''} vacant`
              : 'Fully Occupied'}
          </span>
        </div>
      </div>

      {/* Property Details */}
      <div className="flex flex-1 flex-col p-5">
        {/* Pricing */}
        <div className="mb-2 flex items-baseline justify-between">
          <div>
            <span className="text-xl font-bold tracking-tight text-navy-900">
              {property.rentMax
                ? `${formatCurrency(property.monthlyRent)} - ${formatCurrency(property.rentMax)}`
                : formatCurrency(property.monthlyRent)}
            </span>
            <span className="text-xs font-medium text-slate-500 ml-1">
              /{category.unitLabel}
            </span>
          </div>
          {property.specs.areaSqFt && (
            <span className="text-xs font-semibold text-slate-500">
              {property.specs.areaSqFt} sq.ft
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="line-clamp-1 text-base font-bold text-navy-900 group-hover:text-brand-600 transition-colors">
          {property.title}
        </h3>

        {/* Location */}
        <div className="mt-1.5 flex items-center gap-1 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="line-clamp-1">
            {property.locality}, {property.city}
          </span>
        </div>

        {/* Structural Sub-details */}
        <div className="mt-3.5 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600 space-y-1">
          {property.propertyType === 'pg' && (
            <p className="flex items-center gap-1.5">
              <span className="font-semibold text-navy-900">Sharing:</span>
              <span className="text-slate-600">{property.specs.sharingType}</span>
            </p>
          )}
          {property.propertyType === 'residential' && (
            <p className="flex items-center gap-1.5">
              <span className="font-semibold text-navy-900">Config:</span>
              <span className="text-slate-600">
                {property.specs.beds} BHK • {property.furnishingStatus.replace('_', ' ')}
              </span>
            </p>
          )}
          {property.propertyType === 'commercial' && (
            <p className="flex items-center gap-1.5">
              <span className="font-semibold text-navy-900">Commercial:</span>
              <span className="text-slate-600">Ground/Upper Units • Prime Frontage</span>
            </p>
          )}
        </div>

        {/* Amenities Preview */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {property.amenities.slice(0, 3).map((amenity, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 rounded bg-slate-100/90 px-2 py-0.5 text-[11px] text-slate-600 font-medium"
            >
              <CheckCircle2 className="h-3 w-3 text-brand-600" />
              {amenity}
            </span>
          ))}
          {property.amenities.length > 3 && (
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 font-medium">
              +{property.amenities.length - 3} more
            </span>
          )}
        </div>

        {/* Card Footer Action */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs text-slate-400 font-medium">
            By {property.ownerName} ({property.ownerContactRole})
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 group-hover:translate-x-0.5 transition-transform">
            View Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
};

