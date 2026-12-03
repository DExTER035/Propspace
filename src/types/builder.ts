import { OccupancyStatus, PropertyCategory, PropertyListing, PropertySubUnit } from './property';

export interface BuilderGeneratedUnit {
  id: string;
  floorNumber: number;
  floorName: string;
  parentUnitName?: string; // e.g. "Room 101"
  unitName: string; // e.g. "Bed 101-A" or "Flat 101" or "Shop G-01"
  unitType: 'bed' | 'room' | 'flat' | 'shop' | 'office';
  monthlyRent: number;
  securityDeposit: number;
  status: OccupancyStatus;
  specs: string;
}

export interface StructureGenerationInput {
  propertyType: PropertyCategory;
  floorsCount: number;
  unitsPerFloor: number; // For PG: rooms per floor; For Residential: flats per floor; For Commercial: shops/offices per floor
  subUnitsPerUnit: number; // For PG: beds per room; For Residential/Commercial: 1
  defaultRent: number;
  defaultDeposit: number;
  customUnitType?: 'shop' | 'office';
  bhk?: number;
}

export interface BuilderFormData {
  // Step 1: Basic Details
  title: string;
  propertyType: PropertyCategory;
  address: string;
  locality: string;
  city: string;
  description: string;

  // Step 2: Structure
  floorsCount: number;
  unitsPerFloor: number;
  subUnitsPerUnit: number;
  customUnitType: 'shop' | 'office';
  bhk: number;
  units: BuilderGeneratedUnit[];

  // Step 3: Default Pricing
  defaultRent: number;
  defaultDeposit: number;

  // Step 4: Amenities & Details
  furnishingStatus: 'unfurnished' | 'semi_furnished' | 'fully_furnished';
  genderPreference: 'male' | 'female' | 'unisex' | 'all';
  amenities: string[];
  images: string[];
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export interface PropertyCreationOutput {
  property: PropertyListing;
  subUnits: PropertySubUnit[];
}

