import React, { useState } from 'react';
import {
  X,
  MapPin,
  ShieldCheck,
  Bed,
  Home,
  Store,
  CheckCircle2,
  Send,
  Building2,
  Calendar,
} from 'lucide-react';
import { PropertyListing, PropertySubUnit } from '../../types/property';
import { useAuth } from '../../features/auth/AuthContext';
import { Badge } from './Badge';
import { Button } from './Button';

export interface PropertyDetailModalProps {
  property: PropertyListing | null;
  onClose: () => void;
  onRequireSignIn?: () => void;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  property,
  onClose,
  onRequireSignIn,
}) => {
  const { user, isDemoGuest } = useAuth();
  const [selectedSubUnit, setSelectedSubUnit] = useState<PropertySubUnit | null>(null);
  const [inquirySent, setInquirySent] = useState(false);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  if (!property) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getSubUnitIcon = (type: PropertySubUnit['unitType']) => {
    switch (type) {
      case 'bed':
        return <Bed className="h-4 w-4" />;
      case 'flat':
        return <Home className="h-4 w-4" />;
      case 'shop':
      case 'office':
      default:
        return <Store className="h-4 w-4" />;
    }
  };

  const handleSendInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setInquirySent(true);
    setTimeout(() => {
      setInquirySent(false);
      onClose();
    }, 2200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto bg-navy-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header with Title and Close Button */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 bg-white/95">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <Building2 className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Property Details & Sub-Unit Explorer
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Main Photo Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-slate-100 border border-slate-200">
              <img
                src={property.images[activePhotoIdx] || property.images[0]}
                alt={property.title}
                className="h-full w-full object-cover transition-all duration-300"
              />
              <div className="absolute top-3 left-3 flex gap-2">
                {property.isVerified && (
                  <Badge variant="success" className="bg-white/95 shadow-sm">
                    <span className="flex items-center gap-1 font-semibold text-emerald-700">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                      Document Verified
                    </span>
                  </Badge>
                )}
              </div>
            </div>

            {/* Photo Thumbnails */}
            {property.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {property.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActivePhotoIdx(idx)}
                    className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                      activePhotoIdx === idx
                        ? 'border-brand-600 shadow-sm ring-2 ring-brand-500/20'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Heading & Basic Specs */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold text-navy-900">{property.title}</h2>
              <div className="flex items-center gap-1.5 text-sm text-slate-500">
                <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                <span>
                  {property.address}, {property.locality}, {property.city}
                </span>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 shrink-0 text-right">
              <span className="text-xs text-slate-500 font-medium block">Starting Rent</span>
              <span className="text-2xl font-extrabold text-navy-900">
                {formatCurrency(property.monthlyRent)}
              </span>
              <span className="text-xs text-slate-500 block">
                Deposit: {formatCurrency(property.securityDeposit)}
              </span>
            </div>
          </div>

          {/* About Description */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900 mb-2">
              Overview & Highlights
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">{property.description}</p>
          </div>

          {/* DYNAMIC SUB-UNIT EXPLORER (The Core PropSpace Feature) */}
          <div className="rounded-xl border border-brand-200/80 bg-brand-50/40 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-navy-900 flex items-center gap-2">
                  <span>Granular Inventory & Unit Vacancies</span>
                  <Badge variant="info" size="sm">Dynamic Hierarchy</Badge>
                </h3>
                <p className="text-xs text-slate-600">
                  Select a specific sub-unit (bed, flat, or shop) to view real-time availability.
                </p>
              </div>
              <span className="text-xs font-semibold text-brand-700 bg-white px-2.5 py-1 rounded-full border border-brand-200">
                {property.availableUnits} of {property.totalUnits} Units Vacant
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {property.subUnits.map((unit) => {
                const isSelected = selectedSubUnit?.id === unit.id;
                const isAvailable = unit.status === 'available';

                return (
                  <div
                    key={unit.id}
                    onClick={() => isAvailable && setSelectedSubUnit(unit)}
                    className={`relative rounded-xl border p-3.5 transition-all ${
                      isSelected
                        ? 'border-brand-600 bg-white shadow-md ring-2 ring-brand-500/20'
                        : isAvailable
                        ? 'border-slate-200 bg-white hover:border-brand-400 cursor-pointer'
                        : 'border-slate-200 bg-slate-100/80 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1 mb-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-navy-900">
                        {getSubUnitIcon(unit.unitType)}
                        <span>{unit.name}</span>
                      </div>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          isAvailable
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {unit.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 line-clamp-1 mb-2">{unit.specs}</p>

                    <div className="flex items-baseline justify-between pt-2 border-t border-slate-100">
                      <span className="text-xs font-bold text-navy-900">
                        {formatCurrency(unit.monthlyRent)}
                      </span>
                      {isAvailable && (
                        <span className="text-[11px] font-semibold text-brand-600">
                          {isSelected ? '✓ Selected' : 'Select'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Amenities Grid */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900 mb-3">
              Included Amenities & Infrastructure
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {property.amenities.map((amenity, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Owner Profile Snippet & Inquiry Form */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 font-medium block">Listing Managed By</span>
                <p className="text-sm font-bold text-navy-900">
                  {property.ownerName} ({property.ownerContactRole})
                </p>
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>Listed recently</span>
              </div>
            </div>

            {!user ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 space-y-2.5">
                <p className="text-xs font-bold text-amber-900">
                  {isDemoGuest
                    ? 'Demo Preview — Enquiries Disabled'
                    : 'Sign In Required to Send Enquiries'}
                </p>
                <p className="text-xs text-amber-800">
                  Guests can inspect property structures and unit availability, but saving properties and sending enquiries require an authenticated PropSpace account.
                </p>
                {onRequireSignIn && (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      onClose();
                      onRequireSignIn();
                    }}
                  >
                    {isDemoGuest ? 'Exit Demo & Sign In' : 'Sign In / Register'}
                  </Button>
                )}
              </div>
            ) : inquirySent ? (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-center space-y-1">
                <p className="text-sm font-bold text-emerald-800">
                  Inquiry Dispatched to {property.ownerName}!
                </p>
                <p className="text-xs text-emerald-700">
                  Sample inquiry recorded for {selectedSubUnit ? selectedSubUnit.name : property.title}.
                  In the upcoming Messages module, direct conversation threads will be anchored here.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendInquiry} className="space-y-3">
                <p className="text-xs text-slate-600">
                  Inquire directly with the owner regarding availability
                  {selectedSubUnit ? ` for ${selectedSubUnit.name}` : ''}.
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    readOnly
                    value={
                      selectedSubUnit
                        ? `Hi ${property.ownerName}, I am interested in renting ${selectedSubUnit.name} at ${property.title}.`
                        : `Hi ${property.ownerName}, I would like to check availability at ${property.title}.`
                    }
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-700 focus:outline-none"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    leftIcon={<Send className="h-3.5 w-3.5" />}
                  >
                    Send Inquiry
                  </Button>
                </div>
                <p className="text-[11px] text-slate-400">
                  * Note: This operates on sample data. No real notifications or backend messages are sent yet.
                </p>
              </form>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="border-t border-slate-200 px-6 py-3.5 bg-slate-50 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            PropSpace Discovery Engine • Sample Data Simulation
          </span>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

