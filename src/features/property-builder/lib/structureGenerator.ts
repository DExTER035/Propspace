import {
  BuilderFormData,
  BuilderGeneratedUnit,
  StructureGenerationInput,
  ValidationResult,
} from '../../../types/builder';
import { PropertyListing } from '../../../types/property';

/**
 * Pure generator function to create hierarchical sub-units based on property structure configuration.
 */
export function generatePropertyUnits(input: StructureGenerationInput): BuilderGeneratedUnit[] {
  const {
    propertyType,
    floorsCount,
    unitsPerFloor,
    subUnitsPerUnit,
    defaultRent,
    defaultDeposit,
    customUnitType = 'shop',
    bhk = 2,
  } = input;

  const units: BuilderGeneratedUnit[] = [];

  // Enforce positive bounds
  const safeFloors = Math.max(1, Math.floor(floorsCount));
  const safeUnitsPerFloor = Math.max(1, Math.floor(unitsPerFloor));
  const safeSubUnits = Math.max(1, Math.floor(subUnitsPerUnit));

  for (let f = 1; f <= safeFloors; f++) {
    const floorName = f === 1 && propertyType === 'commercial' ? 'Ground Floor' : `Floor ${f}`;

    for (let u = 1; u <= safeUnitsPerFloor; u++) {
      const unitNumber = `${f}${u.toString().padStart(2, '0')}`;

      if (propertyType === 'pg') {
        // PG Structure: Floor -> Room -> Beds
        const roomName = `Room ${unitNumber}`;
        const sharingLabel =
          safeSubUnits === 1
            ? 'Single Sharing'
            : safeSubUnits === 2
            ? 'Double Sharing'
            : `${safeSubUnits} Sharing`;

        for (let b = 0; b < safeSubUnits; b++) {
          const bedLetter = String.fromCharCode(65 + b); // A, B, C...
          const bedName = `Bed ${unitNumber}-${bedLetter}`;

          units.push({
            id: `unit-pg-f${f}-r${u}-b${b + 1}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 5)}`,
            floorNumber: f,
            floorName,
            parentUnitName: roomName,
            unitName: `${roomName} — ${bedName}`,
            unitType: 'bed',
            monthlyRent: defaultRent,
            securityDeposit: defaultDeposit,
            status: 'available',
            specs: `${sharingLabel} • Bed ${bedLetter} • ${floorName}`,
          });
        }
      } else if (propertyType === 'residential') {
        // Residential Structure: Floor -> Flats
        const flatName = `Flat ${unitNumber}`;
        units.push({
          id: `unit-res-f${f}-fl${u}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 5)}`,
          floorNumber: f,
          floorName,
          parentUnitName: floorName,
          unitName: flatName,
          unitType: 'flat',
          monthlyRent: defaultRent,
          securityDeposit: defaultDeposit,
          status: 'available',
          specs: `${bhk} BHK • ${floorName}`,
        });
      } else if (propertyType === 'commercial') {
        // Commercial Structure: Floor -> Shops or Offices
        const prefix = customUnitType === 'office' ? 'Office' : 'Shop';
        const displayUnitNumber = f === 1 ? `G-${u.toString().padStart(2, '0')}` : unitNumber;
        const commercialName = `${prefix} ${displayUnitNumber}`;

        units.push({
          id: `unit-comm-f${f}-c${u}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 5)}`,
          floorNumber: f,
          floorName,
          parentUnitName: floorName,
          unitName: commercialName,
          unitType: customUnitType,
          monthlyRent: defaultRent,
          securityDeposit: defaultDeposit,
          status: 'available',
          specs: `${customUnitType === 'office' ? 'Office Suite' : 'Retail Shop'} • ${floorName}`,
        });
      }
    }
  }

  return units;
}

/**
 * Validates Step 1: Basic Details.
 */
export function validateBasicDetails(data: {
  title: string;
  propertyType: string;
  address: string;
  city: string;
  description: string;
}): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data.title.trim()) {
    errors.title = 'Property title is required';
  } else if (data.title.trim().length < 4) {
    errors.title = 'Title must be at least 4 characters long';
  }

  if (!data.propertyType) {
    errors.propertyType = 'Property type must be selected';
  }

  if (!data.address.trim()) {
    errors.address = 'Street address is required';
  }

  if (!data.city.trim()) {
    errors.city = 'City is required';
  }

  if (!data.description.trim()) {
    errors.description = 'Property description is required';
  } else if (data.description.trim().length < 15) {
    errors.description = 'Description should be at least 15 characters long';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates Step 2: Structure Configuration.
 */
export function validateStructureConfig(input: {
  floorsCount: number;
  unitsPerFloor: number;
  subUnitsPerUnit: number;
  propertyType: string;
}): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.floorsCount || input.floorsCount <= 0 || !Number.isInteger(input.floorsCount)) {
    errors.floorsCount = 'Number of floors must be a positive whole number (at least 1)';
  } else if (input.floorsCount > 50) {
    errors.floorsCount = 'Maximum supported floors is 50';
  }

  if (!input.unitsPerFloor || input.unitsPerFloor <= 0 || !Number.isInteger(input.unitsPerFloor)) {
    errors.unitsPerFloor = 'Units per floor must be a positive whole number (at least 1)';
  } else if (input.unitsPerFloor > 50) {
    errors.unitsPerFloor = 'Maximum units per floor is 50';
  }

  if (input.propertyType === 'pg') {
    if (!input.subUnitsPerUnit || input.subUnitsPerUnit <= 0 || !Number.isInteger(input.subUnitsPerUnit)) {
      errors.subUnitsPerUnit = 'Beds per room must be at least 1';
    } else if (input.subUnitsPerUnit > 10) {
      errors.subUnitsPerUnit = 'Maximum beds per room is 10';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates Step 3: Pricing.
 */
export function validatePricing(
  units: BuilderGeneratedUnit[],
  defaultRent: number,
  defaultDeposit: number
): ValidationResult {
  const errors: Record<string, string> = {};

  if (defaultRent <= 0 || isNaN(defaultRent)) {
    errors.defaultRent = 'Base rent must be greater than zero';
  }

  if (defaultDeposit < 0 || isNaN(defaultDeposit)) {
    errors.defaultDeposit = 'Security deposit cannot be negative';
  }

  const hasNegativeUnitRent = units.some((u) => u.monthlyRent <= 0 || isNaN(u.monthlyRent));
  if (hasNegativeUnitRent) {
    errors.unitPricing = 'All individual units must have a monthly rent greater than zero';
  }

  const hasNegativeUnitDeposit = units.some((u) => u.securityDeposit < 0 || isNaN(u.securityDeposit));
  if (hasNegativeUnitDeposit) {
    errors.unitPricing = 'Unit security deposits cannot be negative';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Transforms validated BuilderFormData into a full PropertyListing object.
 */
export function buildFinalProperty(
  formData: BuilderFormData,
  ownerName: string = 'Current Owner'
): PropertyListing {
  const {
    title,
    propertyType,
    address,
    locality,
    city,
    description,
    units,
    furnishingStatus,
    genderPreference,
    amenities,
    images,
  } = formData;

  const rents = units.map((u) => u.monthlyRent);
  const minRent = rents.length > 0 ? Math.min(...rents) : formData.defaultRent;
  const maxRent = rents.length > 0 ? Math.max(...rents) : formData.defaultRent;

  const defaultImages = [
    propertyType === 'pg'
      ? 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80'
      : propertyType === 'residential'
      ? 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80'
      : 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80',
  ];

  const subUnits = units.map((u) => ({
    id: u.id,
    name: u.unitName,
    unitType: u.unitType,
    monthlyRent: u.monthlyRent,
    status: u.status,
    specs: u.specs,
  }));

  const availableUnits = subUnits.filter((u) => u.status === 'available').length;

  return {
    id: `prop-created-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
    title,
    propertyType,
    city,
    locality: locality.trim() || city,
    address,
    monthlyRent: minRent,
    rentMax: minRent !== maxRent ? maxRent : undefined,
    securityDeposit: formData.defaultDeposit,
    isVerified: false,
    furnishingStatus,
    amenities: amenities.length > 0 ? amenities : ['24/7 Water Supply', 'Security Guard', 'Power Backup'],
    images: images.length > 0 ? images : defaultImages,
    description,
    featured: false,
    totalUnits: subUnits.length,
    availableUnits,
    subUnits,
    ownerName,
    ownerContactRole: 'Owner',
    specs: {
      beds: propertyType === 'pg' ? subUnits.length : propertyType === 'residential' ? formData.bhk : undefined,
      bathrooms: propertyType === 'residential' ? Math.max(1, formData.bhk - 1) : undefined,
      areaSqFt: propertyType === 'commercial' ? formData.unitsPerFloor * 450 : propertyType === 'residential' ? formData.bhk * 450 : undefined,
      sharingType: propertyType === 'pg' ? `${formData.subUnitsPerUnit} Sharing` : undefined,
      genderPreference: propertyType === 'pg' ? genderPreference : undefined,
      totalFloors: formData.floorsCount,
    },
    createdAt: new Date().toISOString(),
  };
}

