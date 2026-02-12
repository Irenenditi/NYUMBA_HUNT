import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {getListings} from '../services';
import { Listing, SearchFilters } from '../types';

const Listings: React.FC = () => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<SearchFilters>({});

  useEffect(() => {
    fetchListings();
  }, [filters]);

  const fetchListings = async () => {
    try {
      setLoading(true);
      
      // Build filters object from state
      const apiFilters: any = {};
      if (filters.propertyType) apiFilters.propertyType = filters.propertyType;
      if (filters.priceMin) apiFilters.minPrice = filters.priceMin;
      if (filters.priceMax) apiFilters.maxPrice = filters.priceMax;
      if (filters.bedrooms) apiFilters.bedrooms = filters.bedrooms;
      if (filters.bathrooms) apiFilters.bathrooms = filters.bathrooms;
      if (filters.location) apiFilters.location = filters.location;
      
      const response = await getListings(apiFilters);
      
      // Transform API response to match frontend interface
      const transformedListings: Listing[] = response.listings.map((item: any) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        price: parseFloat(item.price),
        currency: item.currency || 'USD',
        location: {
          address: item.address,
          latitude: item.location?.coordinates?.[1] || 0, // PostGIS returns [longitude, latitude]
          longitude: item.location?.coordinates?.[0] || 0
        },
        propertyType: item.property_type,
        bedrooms: item.bedrooms,
        bathrooms: parseFloat(item.bathrooms),
        area: item.area,
        amenities: item.amenities || [],
        images: item.images ? item.images.map((hash: string) => `https://gateway.pinata.cloud/ipfs/${hash}`) : [],
        landlordId: item.landlord_id,
        landlord: {
          id: item.landlord_id,
          walletAddress: item.landlord_wallet,
          name: item.landlord_name,
          role: 'landlord' as const,
          createdAt: item.created_at
        },
        available: item.available,
        createdAt: item.created_at,
        blockchainHash: item.blockchain_hash
      }));
      
      setListings(transformedListings);
    } catch (error) {
      console.error('Error fetching listings:', error);
      // Show error message to user
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Available Properties</h1>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {listings.map((listing) => (
          <div key={listing.id} className="listing-card bg-white rounded-lg shadow-md overflow-hidden">
            <div className="h-48 bg-gray-200">
              {listing.images && listing.images.length > 0 ? (
                <img 
                  src={listing.images[0]} 
                  alt={listing.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-4xl mb-2">🏠</div>
                    <p className="text-gray-500 text-sm">No Image</p>
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold text-gray-900">{listing.title}</h3>
                <span className="text-xl font-bold text-blue-600">
                  ${listing.price}/mo
                </span>
              </div>
              
              <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                {listing.description}
              </p>
              
              <div className="flex items-center text-sm text-gray-500 mb-3">
                <span className="mr-4">📍 {listing.location.address}</span>
              </div>
              
              <div className="flex items-center text-sm text-gray-500 mb-4">
                <span className="mr-4">🛏️ {listing.bedrooms} bed</span>
                <span className="mr-4">🚿 {listing.bathrooms} bath</span>
                <span>📐 {listing.area} sqft</span>
              </div>
              
              <div className="flex justify-between items-center">
                <div className="flex items-center text-sm text-gray-500">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  Available
                </div>
                <Link
                  to={`/listing/${listing.id}`}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                >
                  View Details
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {listings.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No properties found matching your criteria.</p>
        </div>
      )}
    </div>
  );
};

export default Listings;
