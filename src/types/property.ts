export type PropertyCategory = 'pg' | 'residential' | 'commercial';

export type OccupancyStatus = 'available' | 'reserved' | 'occupied' | 'maintenance';

export interface PropertySubUnit {
  id: string;
  name: string;
  unitType: 'bed' | 'room' | 'flat' | 'shop' | 'office';
  monthlyRent: number;
  status: OccupancyStatus;
  specs?: string; // e.g. "Upper Bunk", "Balcony View", "450 sq.ft", "Master Bedroom"
}

export interface PropertyListing {
  id: string;
  title: string;
  propertyType: PropertyCategory;
  city: string;
  locality: string;
  address: string;
  monthlyRent: number;
  rentMax?: number; // For ranges, e.g. in PGs with single vs triple sharing
  securityDeposit: number;
  isVerified: boolean;
  furnishingStatus: 'unfurnished' | 'semi_furnished' | 'fully_furnished';
  amenities: string[];
  images: string[];
  description: string;
  featured?: boolean;
  totalUnits: number;
  availableUnits: number;
  subUnits: PropertySubUnit[];
  ownerName: string;
  ownerContactRole: 'Owner' | 'Manager' | 'Host';
  specs: {
    beds?: number;
    bathrooms?: number;
    areaSqFt?: number;
    sharingType?: string; // e.g. "Single, Double & Triple Sharing"
    genderPreference?: 'male' | 'female' | 'unisex' | 'all';
    floorNumber?: number;
    totalFloors?: number;
  };
  createdAt: string;
}

export type SortOption =
  | 'recommended'
  | 'price_asc'
  | 'price_desc'
  | 'available_units'
  | 'newest';

export interface PropertyFilterState {
  searchQuery: string;
  category: 'all' | PropertyCategory;
  priceRange: 'all' | 'under_10k' | '10k_to_25k' | '25k_to_50k' | 'above_50k';
  verifiedOnly: boolean;
  genderPreference: 'all' | 'male' | 'female';
  sortBy: SortOption;
}

