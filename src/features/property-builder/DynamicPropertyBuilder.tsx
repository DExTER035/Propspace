import React, { useState, useEffect } from 'react';
import {
  Layers,
  Home,
  Store,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Bed,
  Check,
  AlertCircle,
  Edit2,
  RotateCcw,
} from 'lucide-react';
import { PropertyListing } from '../../types/property';
import { BuilderFormData } from '../../types/builder';
import {
  generatePropertyUnits,
  validateBasicDetails,
  validateStructureConfig,
  validatePricing,
  buildFinalProperty,
} from './lib/structureGenerator';
import { Container } from '../../components/ui/Container';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';

export interface DynamicPropertyBuilderProps {
  onSaveProperty: (newProperty: PropertyListing) => void;
  onCancel: () => void;
  previewMode?: boolean;
  onSignInRedirect?: () => void;
}

export const DynamicPropertyBuilder: React.FC<DynamicPropertyBuilderProps> = ({
  onSaveProperty,
  onCancel,
  previewMode = false,
  onSignInRedirect,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Builder Form State
  const [formData, setFormData] = useState<BuilderFormData>({
    title: '',
    propertyType: 'pg',
    address: '',
    locality: '',
    city: 'Bangalore',
    description: '',

    floorsCount: 2,
    unitsPerFloor: 3,
    subUnitsPerUnit: 2, // 2 beds per room
    customUnitType: 'shop',
    bhk: 2,
    units: [],

    defaultRent: 8500,
    defaultDeposit: 15000,

    furnishingStatus: 'fully_furnished',
    genderPreference: 'unisex',
    amenities: ['High-Speed Wi-Fi', '24/7 Power Backup', 'CCTV Security', 'Housekeeping'],
    images: [],
  });

  // Automatically generate units whenever structure or base pricing changes in Step 2
  useEffect(() => {
    const generated = generatePropertyUnits({
      propertyType: formData.propertyType,
      floorsCount: formData.floorsCount,
      unitsPerFloor: formData.unitsPerFloor,
      subUnitsPerUnit: formData.subUnitsPerUnit,
      defaultRent: formData.defaultRent,
      defaultDeposit: formData.defaultDeposit,
      customUnitType: formData.customUnitType,
      bhk: formData.bhk,
    });

    setFormData((prev) => ({
      ...prev,
      units: generated,
    }));
  }, [
    formData.propertyType,
    formData.floorsCount,
    formData.unitsPerFloor,
    formData.subUnitsPerUnit,
    formData.customUnitType,
    formData.bhk,
  ]);

  // Step 1 Validation & Navigation
  const handleStep1Next = () => {
    const val = validateBasicDetails({
      title: formData.title,
      propertyType: formData.propertyType,
      address: formData.address,
      city: formData.city,
      description: formData.description,
    });

    if (!val.isValid) {
      setErrors(val.errors);
      return;
    }

    setErrors({});
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Step 2 Validation & Navigation
  const handleStep2Next = () => {
    const val = validateStructureConfig({
      floorsCount: formData.floorsCount,
      unitsPerFloor: formData.unitsPerFloor,
      subUnitsPerUnit: formData.subUnitsPerUnit,
      propertyType: formData.propertyType,
    });

    if (!val.isValid) {
      setErrors(val.errors);
      return;
    }

    setErrors({});
    setCurrentStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Step 3 Validation & Navigation
  const handleStep3Next = () => {
    const val = validatePricing(formData.units, formData.defaultRent, formData.defaultDeposit);

    if (!val.isValid) {
      setErrors(val.errors);
      return;
    }

    setErrors({});
    setCurrentStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Step 4 Navigation
  const handleStep4Next = () => {
    setCurrentStep(5);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Step 5 Save
  const handleFinalSave = () => {
    if (previewMode) return;
    const newProperty = buildFinalProperty(formData, 'Ramesh Sundaram');
    onSaveProperty(newProperty);
  };

  // Helper to update a single unit's rent or deposit
  const handleUnitPriceChange = (unitId: string, field: 'monthlyRent' | 'securityDeposit', value: number) => {
    setFormData((prev) => ({
      ...prev,
      units: prev.units.map((u) => {
        if (u.id !== unitId) return u;
        return {
          ...u,
          [field]: Math.max(0, value),
        };
      }),
    }));
  };

  // Helper to rename a unit
  const handleUnitNameChange = (unitId: string, newName: string) => {
    setFormData((prev) => ({
      ...prev,
      units: prev.units.map((u) => {
        if (u.id !== unitId) return u;
        return {
          ...u,
          unitName: newName,
        };
      }),
    }));
  };

  // Apply default rent across all units
  const handleApplyDefaultsToAll = () => {
    setFormData((prev) => ({
      ...prev,
      units: prev.units.map((u) => ({
        ...u,
        monthlyRent: prev.defaultRent,
        securityDeposit: prev.defaultDeposit,
      })),
    }));
  };

  // Toggle amenity
  const handleToggleAmenity = (amenity: string) => {
    setFormData((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists ? prev.amenities.filter((a) => a !== amenity) : [...prev.amenities, amenity],
      };
    });
  };

  // Step titles
  const steps = [
    { num: 1, title: 'Basic Details' },
    { num: 2, title: 'Structure' },
    { num: 3, title: 'Pricing' },
    { num: 4, title: 'Amenities' },
    { num: 5, title: 'Review & Publish' },
  ];

  return (
    <div className="py-8 space-y-8">
      <Container size="lg">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 tracking-tight">
                Dynamic Property Builder
              </h1>
              <Badge variant={previewMode ? 'warning' : 'info'}>
                {previewMode ? 'Demo Preview Only' : 'Stage 2'}
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Configure hierarchical real estate models: PGs (Floors $\rightarrow$ Rooms $\rightarrow$ Beds),
              residential flats, or commercial spaces.
            </p>
          </div>

          <Button variant="ghost" size="sm" onClick={onCancel}>
            Exit Builder
          </Button>
        </div>

        {/* Step Indicator Progress Bar */}
        <div className="grid grid-cols-5 gap-2 sm:gap-4">
          {steps.map((s) => {
            const isCompleted = currentStep > s.num;
            const isCurrent = currentStep === s.num;

            return (
              <div key={s.num} className="space-y-1.5">
                <div
                  className={`h-2 rounded-full transition-all ${
                    isCompleted ? 'bg-emerald-500' : isCurrent ? 'bg-brand-600' : 'bg-slate-200'
                  }`}
                />
                <div className="flex items-center gap-1.5">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      isCompleted
                        ? 'bg-emerald-100 text-emerald-800'
                        : isCurrent
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {isCompleted ? <Check className="h-3 w-3" /> : s.num}
                  </span>
                  <span
                    className={`hidden sm:inline text-xs font-semibold truncate ${
                      isCurrent ? 'text-navy-900' : isCompleted ? 'text-slate-700' : 'text-slate-400'
                    }`}
                  >
                    {s.title}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* ========================================================================= */}
        {/* STEP 1: BASIC DETAILS                                                    */}
        {/* ========================================================================= */}
        {currentStep === 1 && (
          <div className="max-w-3xl mx-auto space-y-6">
            <Card className="p-6 sm:p-8 space-y-6 border-slate-200">
              <div>
                <h2 className="text-xl font-bold text-navy-900">Step 1: Property Identity & Type</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Choose your structural archetype and provide essential address details.
                </p>
              </div>

              {/* Property Category Selection Cards */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Select Property Archetype *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Option A: PG / Hostel */}
                  <div
                    onClick={() =>
                      setFormData((p) => ({
                        ...p,
                        propertyType: 'pg',
                        defaultRent: 8500,
                        defaultDeposit: 15000,
                      }))
                    }
                    className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                      formData.propertyType === 'pg'
                        ? 'border-brand-600 bg-brand-50/50 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-2 rounded-lg bg-brand-100 text-brand-700">
                        <Bed className="h-5 w-5" />
                      </div>
                      <Badge variant="info">Bed Level</Badge>
                    </div>
                    <p className="text-sm font-bold text-navy-900">PG & Co-Living</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Floors $\rightarrow$ Rooms $\rightarrow$ Beds. Lease individual beds with meal options.
                    </p>
                  </div>

                  {/* Option B: Residential */}
                  <div
                    onClick={() =>
                      setFormData((p) => ({
                        ...p,
                        propertyType: 'residential',
                        defaultRent: 28000,
                        defaultDeposit: 80000,
                      }))
                    }
                    className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                      formData.propertyType === 'residential'
                        ? 'border-emerald-600 bg-emerald-50/50 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700">
                        <Home className="h-5 w-5" />
                      </div>
                      <Badge variant="success">Unit Level</Badge>
                    </div>
                    <p className="text-sm font-bold text-navy-900">Residential Flats</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Floors $\rightarrow$ Independent Flats / Apartments with BHK configurations.
                    </p>
                  </div>

                  {/* Option C: Commercial */}
                  <div
                    onClick={() =>
                      setFormData((p) => ({
                        ...p,
                        propertyType: 'commercial',
                        defaultRent: 45000,
                        defaultDeposit: 150000,
                      }))
                    }
                    className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                      formData.propertyType === 'commercial'
                        ? 'border-amber-600 bg-amber-50/50 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-2 rounded-lg bg-amber-100 text-amber-700">
                        <Store className="h-5 w-5" />
                      </div>
                      <Badge variant="warning">Shop / Office</Badge>
                    </div>
                    <p className="text-sm font-bold text-navy-900">Commercial Hub</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Floors $\rightarrow$ Retail Shops or Corporate Workstation Suites.
                    </p>
                  </div>
                </div>
              </div>

              {/* Title Input */}
              <Input
                label="Property Listing Title *"
                placeholder="e.g. Royal Palms Executive PG & Co-Living"
                value={formData.title}
                onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                error={errors.title}
                helperText="A clear, identifiable headline for seekers."
              />

              {/* Address Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Street Address *"
                  placeholder="e.g. 104, 80ft Road, 4th Block"
                  value={formData.address}
                  onChange={(e) => setFormData((p) => ({ ...p, address: e.target.value }))}
                  error={errors.address}
                />
                <Input
                  label="Neighborhood / Locality"
                  placeholder="e.g. Koramangala"
                  value={formData.locality}
                  onChange={(e) => setFormData((p) => ({ ...p, locality: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="City *"
                  placeholder="e.g. Bangalore"
                  value={formData.city}
                  onChange={(e) => setFormData((p) => ({ ...p, city: e.target.value }))}
                  error={errors.city}
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-navy-900">
                  Property Description *
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe your property amenities, target audience, proximity to transit, and house rules..."
                  value={formData.description}
                  onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                />
                {errors.description && (
                  <p className="text-xs text-rose-600 font-medium">{errors.description}</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <Button variant="ghost" onClick={onCancel}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={handleStep1Next} rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Continue to Structure
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 2: STRUCTURE CONFIGURATION (THE ENGINE)                             */}
        {/* ========================================================================= */}
        {currentStep === 2 && (
          <div className="max-w-4xl mx-auto space-y-6">
            <Card className="p-6 sm:p-8 space-y-6 border-slate-200">
              <div>
                <h2 className="text-xl font-bold text-navy-900">Step 2: Dynamic Structure Configuration</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure floors, rooms, and rentable sub-units. The engine generates structured unique IDs and default names.
                </p>
              </div>

              {/* Structural Inputs Based on Property Type */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
                <div>
                  <label className="block text-xs font-bold text-navy-900 mb-1.5">
                    Number of Floors *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={formData.floorsCount}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, floorsCount: Math.max(1, parseInt(e.target.value) || 1) }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-navy-900 focus:border-brand-600 focus:outline-none"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Total physical storeys</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-navy-900 mb-1.5">
                    {formData.propertyType === 'pg'
                      ? 'Rooms per Floor *'
                      : formData.propertyType === 'residential'
                      ? 'Flats per Floor *'
                      : 'Commercial Units per Floor *'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={formData.unitsPerFloor}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, unitsPerFloor: Math.max(1, parseInt(e.target.value) || 1) }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-navy-900 focus:border-brand-600 focus:outline-none"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Count on each floor</p>
                </div>

                {formData.propertyType === 'pg' && (
                  <div>
                    <label className="block text-xs font-bold text-navy-900 mb-1.5">
                      Beds per Room (Sharing) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={formData.subUnitsPerUnit}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          subUnitsPerUnit: Math.max(1, parseInt(e.target.value) || 1),
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-navy-900 focus:border-brand-600 focus:outline-none"
                    />
                    <p className="text-[11px] text-slate-500 mt-1">1: Single, 2: Twin, 3: Triple</p>
                  </div>
                )}

                {formData.propertyType === 'residential' && (
                  <div>
                    <label className="block text-xs font-bold text-navy-900 mb-1.5">
                      Default Configuration *
                    </label>
                    <select
                      value={formData.bhk}
                      onChange={(e) => setFormData((p) => ({ ...p, bhk: parseInt(e.target.value) || 2 }))}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-navy-900 focus:border-brand-600 focus:outline-none"
                    >
                      <option value="1">1 BHK Apartment</option>
                      <option value="2">2 BHK Apartment</option>
                      <option value="3">3 BHK Apartment</option>
                      <option value="4">4 BHK Penthouse</option>
                    </select>
                    <p className="text-[11px] text-slate-500 mt-1">Bedrooms count</p>
                  </div>
                )}

                {formData.propertyType === 'commercial' && (
                  <div>
                    <label className="block text-xs font-bold text-navy-900 mb-1.5">
                      Commercial Unit Type *
                    </label>
                    <select
                      value={formData.customUnitType}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          customUnitType: e.target.value as 'shop' | 'office',
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-navy-900 focus:border-brand-600 focus:outline-none"
                    >
                      <option value="shop">Retail Shop</option>
                      <option value="office">Office Suite</option>
                    </select>
                    <p className="text-[11px] text-slate-500 mt-1">Type of commercial leasing</p>
                  </div>
                )}
              </div>

              {errors.floorsCount && <p className="text-xs text-rose-600">{errors.floorsCount}</p>}
              {errors.unitsPerFloor && <p className="text-xs text-rose-600">{errors.unitsPerFloor}</p>}
              {errors.subUnitsPerUnit && <p className="text-xs text-rose-600">{errors.subUnitsPerUnit}</p>}

              {/* Generation Summary Pill */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-brand-200 bg-brand-50/60 p-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-brand-600 text-white">
                    <Layers className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-navy-900">
                      Generated: {formData.units.length} Total Rentable Units
                    </p>
                    <p className="text-xs text-slate-600">
                      {formData.floorsCount} Floors •{' '}
                      {formData.propertyType === 'pg'
                        ? `${formData.floorsCount * formData.unitsPerFloor} Rooms • ${formData.units.length} Individual Beds`
                        : `${formData.units.length} Units`}
                    </p>
                  </div>
                </div>
                <Badge variant="info">Ready to Customize</Badge>
              </div>

              {/* Editable Units List Preview */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Generated Units & Names (Editable)
                  </span>
                  <span className="text-xs text-slate-500">
                    Showing all {formData.units.length} units
                  </span>
                </div>

                <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
                  {formData.units.map((unit) => (
                    <div key={unit.id} className="p-3 flex items-center justify-between gap-3 hover:bg-slate-50/80">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-xs font-semibold text-slate-400 shrink-0">
                          {unit.floorName}:
                        </span>
                        <input
                          type="text"
                          value={unit.unitName}
                          onChange={(e) => handleUnitNameChange(unit.id, e.target.value)}
                          className="rounded border border-slate-200 px-2 py-1 text-xs font-bold text-navy-900 focus:border-brand-600 focus:outline-none w-48 sm:w-64"
                        />
                      </div>
                      <span className="text-[11px] text-slate-500 truncate hidden sm:inline">
                        {unit.specs}
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                        Available
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <Button variant="outline" onClick={() => setCurrentStep(1)} leftIcon={<ArrowLeft className="h-4 w-4" />}>
                  Back: Basic Details
                </Button>
                <Button variant="primary" onClick={handleStep2Next} rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Continue to Pricing
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 3: PRICING (DEFAULT + UNIT-LEVEL OVERRIDES)                          */}
        {/* ========================================================================= */}
        {currentStep === 3 && (
          <div className="max-w-4xl mx-auto space-y-6">
            <Card className="p-6 sm:p-8 space-y-6 border-slate-200">
              <div>
                <h2 className="text-xl font-bold text-navy-900">Step 3: Base Pricing & Unit-Level Overrides</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Set base monthly rents and deposits. You can override individual units (e.g. balcony rooms, ground floor shops).
                </p>
              </div>

              {/* Base Pricing Ribbon */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 items-end">
                <Input
                  label="Default Monthly Rent (₹) *"
                  type="number"
                  min="1"
                  value={formData.defaultRent}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      defaultRent: Math.max(0, parseInt(e.target.value) || 0),
                    }))
                  }
                  error={errors.defaultRent}
                />

                <Input
                  label="Default Security Deposit (₹)"
                  type="number"
                  min="0"
                  value={formData.defaultDeposit}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      defaultDeposit: Math.max(0, parseInt(e.target.value) || 0),
                    }))
                  }
                  error={errors.defaultDeposit}
                />

                <Button
                  variant="outline"
                  size="md"
                  onClick={handleApplyDefaultsToAll}
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                >
                  Apply to All Units
                </Button>
              </div>

              {errors.unitPricing && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errors.unitPricing}</span>
                </div>
              )}

              {/* Individual Unit Pricing Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Unit-Level Pricing Matrix
                  </span>
                  <span className="text-xs text-slate-500">
                    Customize rent per bed, flat, or shop as needed
                  </span>
                </div>

                <div className="max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2.5">Unit / Bed</th>
                        <th className="px-4 py-2.5">Floor</th>
                        <th className="px-4 py-2.5">Monthly Rent (₹)</th>
                        <th className="px-4 py-2.5">Security Deposit (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {formData.units.map((unit) => (
                        <tr key={unit.id} className="hover:bg-slate-50/80">
                          <td className="px-4 py-2 font-bold text-navy-900">{unit.unitName}</td>
                          <td className="px-4 py-2 text-slate-500">{unit.floorName}</td>
                          <td className="px-4 py-2">
                            <input
                              type="number"
                              min="1"
                              value={unit.monthlyRent}
                              onChange={(e) =>
                                handleUnitPriceChange(unit.id, 'monthlyRent', parseInt(e.target.value) || 0)
                              }
                              className="w-28 rounded border border-slate-200 px-2 py-1 text-xs font-semibold text-navy-900 focus:border-brand-600 focus:outline-none"
                            />
                          </td>
                          <td className="px-4 py-2">
                            <input
                              type="number"
                              min="0"
                              value={unit.securityDeposit}
                              onChange={(e) =>
                                handleUnitPriceChange(unit.id, 'securityDeposit', parseInt(e.target.value) || 0)
                              }
                              className="w-28 rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 focus:border-brand-600 focus:outline-none"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <Button variant="outline" onClick={() => setCurrentStep(2)} leftIcon={<ArrowLeft className="h-4 w-4" />}>
                  Back: Structure
                </Button>
                <Button variant="primary" onClick={handleStep3Next} rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Continue to Amenities
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 4: AMENITIES & DETAILS                                              */}
        {/* ========================================================================= */}
        {currentStep === 4 && (
          <div className="max-w-3xl mx-auto space-y-6">
            <Card className="p-6 sm:p-8 space-y-6 border-slate-200">
              <div>
                <h2 className="text-xl font-bold text-navy-900">Step 4: Amenities & Policies</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select furnishing levels and amenities included in the lease.
                </p>
              </div>

              {/* Furnishing Status */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Furnishing Level
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(['fully_furnished', 'semi_furnished', 'unfurnished'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, furnishingStatus: status }))}
                      className={`p-3 rounded-lg border text-xs font-semibold capitalize transition-all ${
                        formData.furnishingStatus === status
                          ? 'border-brand-600 bg-brand-50 text-brand-700'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {status.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Gender Preference (for PGs) */}
              {formData.propertyType === 'pg' && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Gender Preference
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['unisex', 'male', 'female'] as const).map((gender) => (
                      <button
                        key={gender}
                        type="button"
                        onClick={() => setFormData((p) => ({ ...p, genderPreference: gender }))}
                        className={`p-3 rounded-lg border text-xs font-semibold capitalize transition-all ${
                          formData.genderPreference === gender
                            ? 'border-brand-600 bg-brand-50 text-brand-700'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {gender === 'unisex' ? 'Co-Ed / Unisex' : gender}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Curated Amenities Checkbox Grid */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Included Amenities
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    'High-Speed Wi-Fi',
                    '24/7 Power Backup',
                    'CCTV Security',
                    'Air Conditioning',
                    '3-Time Meals Included',
                    'Attached Bathroom',
                    'Housekeeping',
                    'Washing Machine',
                    'Covered Parking',
                    'Elevator Access',
                    'Biometric Entry',
                    'Fire Sprinklers',
                  ].map((amenity) => {
                    const isChecked = formData.amenities.includes(amenity);
                    return (
                      <div
                        key={amenity}
                        onClick={() => handleToggleAmenity(amenity)}
                        className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs font-medium cursor-pointer transition-all ${
                          isChecked
                            ? 'border-brand-600 bg-brand-50/50 text-navy-900 font-semibold'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            isChecked ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300'
                          }`}
                        >
                          {isChecked && <Check className="h-3 w-3" />}
                        </div>
                        <span className="truncate">{amenity}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <Button variant="outline" onClick={() => setCurrentStep(3)} leftIcon={<ArrowLeft className="h-4 w-4" />}>
                  Back: Pricing
                </Button>
                <Button variant="primary" onClick={handleStep4Next} rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Continue to Review
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 5: REVIEW & PUBLISH                                                 */}
        {/* ========================================================================= */}
        {currentStep === 5 && (
          <div className="max-w-4xl mx-auto space-y-6">
            <Card className="p-6 sm:p-8 space-y-6 border-slate-200">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-navy-900">Step 5: Review & Save Property</h2>
                  <Badge variant="success">All Checks Passed</Badge>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Confirm your generated structure, units, and pricing before publishing to your inventory.
                </p>
              </div>

              {/* High-Level Review Card */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-navy-900">{formData.title}</h3>
                      <span className="rounded bg-navy-900 px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                        {formData.propertyType}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formData.address}, {formData.locality ? `${formData.locality}, ` : ''}{formData.city}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setCurrentStep(1)} leftIcon={<Edit2 className="h-3 w-3" />}>
                    Edit Details
                  </Button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                  <div className="bg-white p-3 rounded-lg border border-slate-200">
                    <span className="text-[11px] text-slate-500 block">Floors</span>
                    <span className="text-base font-extrabold text-navy-900">{formData.floorsCount}</span>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-slate-200">
                    <span className="text-[11px] text-slate-500 block">Total Units</span>
                    <span className="text-base font-extrabold text-brand-600">{formData.units.length} Units</span>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-slate-200">
                    <span className="text-[11px] text-slate-500 block">Starting Rent</span>
                    <span className="text-base font-extrabold text-navy-900">
                      ₹{Math.min(...formData.units.map((u) => u.monthlyRent)).toLocaleString('en-IN')}/mo
                    </span>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-slate-200">
                    <span className="text-[11px] text-slate-500 block">Initial Vacancy</span>
                    <span className="text-base font-extrabold text-emerald-600">100% Available</span>
                  </div>
                </div>
              </div>

              {/* Generated Units Breakdown */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Configured Rentable Units ({formData.units.length})
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => setCurrentStep(3)} leftIcon={<Edit2 className="h-3 w-3" />}>
                    Edit Pricing
                  </Button>
                </div>

                <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2">Unit Name</th>
                        <th className="px-4 py-2">Floor</th>
                        <th className="px-4 py-2">Monthly Rent</th>
                        <th className="px-4 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {formData.units.map((unit) => (
                        <tr key={unit.id} className="hover:bg-slate-50">
                          <td className="px-4 py-2 font-bold text-navy-900">{unit.unitName}</td>
                          <td className="px-4 py-2 text-slate-500">{unit.floorName}</td>
                          <td className="px-4 py-2 font-semibold text-navy-900">
                            ₹{unit.monthlyRent.toLocaleString('en-IN')}/mo
                          </td>
                          <td className="px-4 py-2">
                            <Badge variant="success">Available</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Amenities Review */}
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Included Amenities ({formData.amenities.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {formData.amenities.map((a, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded bg-slate-100 px-2.5 py-1 text-xs text-slate-700 font-medium"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-brand-600" />
                      {a}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              {previewMode && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 space-y-1">
                  <p className="font-bold">Demo Preview Mode — Saving & Publishing Disabled</p>
                  <p>
                    You can explore all 5 builder steps with sample configuration, but publishing properties requires a verified Owner account.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <Button variant="outline" onClick={() => setCurrentStep(4)} leftIcon={<ArrowLeft className="h-4 w-4" />}>
                  Back: Amenities
                </Button>
                {previewMode ? (
                  <Button
                    variant="primary"
                    onClick={onSignInRedirect || onCancel}
                  >
                    Exit Demo & Sign In to Publish
                  </Button>
                ) : (
                  <Button variant="primary" onClick={handleFinalSave} leftIcon={<Sparkles className="h-4 w-4" />}>
                    Save & Publish to Inventory
                  </Button>
                )}
              </div>
            </Card>
          </div>
        )}
      </Container>
    </div>
  );
};
