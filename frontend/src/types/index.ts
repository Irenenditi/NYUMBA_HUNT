export interface User {
  id: string;
  walletAddress: string;
  email?: string;
  name?: string;
  role: 'landlord' | 'tenant';
  createdAt: string;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  location: {
    address: string;
    latitude: number;
    longitude: number;
  };
  propertyType: 'apartment' | 'house' | 'studio' | 'townhouse';
  bedrooms: number;
  bathrooms: number;
  area: number;
  amenities: string[];
  images: string[];
  landlordId: string;
  landlord: User;
  available: boolean;
  createdAt: string;
  blockchainHash?: string;
}

export interface RentalAgreement {
  id: string;
  listingId: string;
  tenantId: string;
  landlordId: string;
  depositAmount: number;
  startDate: string;
  endDate: string;
  status: 'pending' | 'active' | 'completed' | 'disputed';
  smartContractAddress: string;
  createdAt: string;
}

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface SearchFilters {
  location?: string;
  priceMin?: number;
  priceMax?: number;
  propertyType?: string;
  bedrooms?: number;
  bathrooms?: number;
  amenities?: string[];
}
