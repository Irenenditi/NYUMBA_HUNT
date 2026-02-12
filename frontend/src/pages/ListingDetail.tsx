import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Listing } from '../types';
import { useWeb3 } from '../hooks/useWeb3';
import {getListing} from '../services';

const ListingDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const { account, isConnected } = useWeb3();

  useEffect(() => {
    if (id) {
      fetchListing(id);
    }
  }, [id]);

  const fetchListing = async (listingId: string) => {
    try {
      setLoading(true);
      
      // Call API to get listing details
      const response = await getListing(listingId);
      
      // Transform API response to match frontend interface
      const transformedListing: Listing = {
        id: response.id,
        title: response.title,
        description: response.description,
        price: parseFloat(response.price),
        currency: response.currency || 'USD',
        location: {
          address: response.address,
          latitude: response.location?.coordinates?.[1] || 0,
          longitude: response.location?.coordinates?.[0] || 0
        },
        propertyType: response.property_type,
        bedrooms: response.bedrooms,
        bathrooms: parseFloat(response.bathrooms),
        area: response.area,
        amenities: response.amenities || [],
        images: response.images ? response.images.map((hash: string) => `https://gateway.pinata.cloud/ipfs/${hash}`) : [],
        landlordId: response.landlord_id,
        landlord: {
          id: response.landlord_id,
          walletAddress: response.landlord_wallet,
          name: response.landlord_name,
          role: 'landlord' as const,
          createdAt: response.created_at
        },
        available: response.available,
        createdAt: response.created_at,
        blockchainHash: response.blockchain_hash
      };
      
      setListing(transformedListing);
    } catch (error: any) {
      console.error('Error fetching listing:', error);
      if (error.response?.status === 404) {
        setListing(null);
      } else {
        // Show error message but keep listing null to show not found
        setListing(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDepositPayment = async () => {
    if (!isConnected || !account) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      // Smart contract interaction would go here
      alert('Deposit payment functionality will be implemented with smart contracts');
      setShowDepositModal(false);
    } catch (error) {
      console.error('Error processing deposit:', error);
      alert('Error processing deposit payment');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Property Not Found</h2>
        <Link to="/listings" className="text-blue-600 hover:text-blue-800">
          Back to Listings
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6">
            {/* Image Gallery */}
            {listing.images && listing.images.length > 0 ? (
              <div className="relative">
                {/* Main Image */}
                <div className="h-96 bg-gray-200">
                  <img 
                    src={listing.images[0]} 
                    alt={listing.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {/* Thumbnail Gallery */}
                {listing.images.length > 1 && (
                  <div className="flex space-x-2 p-4 bg-gray-50 overflow-x-auto">
                    {listing.images.map((image, index) => (
                      <img
                        key={index}
                        src={image}
                        alt={`${listing.title} - Image ${index + 1}`}
                        className="w-20 h-20 object-cover rounded cursor-pointer hover:opacity-75 transition"
                        onClick={() => {
                          // Simple click handler to change main image
                          const mainImg = document.querySelector('.h-96 img') as HTMLImageElement;
                          if (mainImg) mainImg.src = image;
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="h-96 bg-gray-200 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl mb-4">🏠</div>
                  <p className="text-gray-500">No images available</p>
                </div>
              </div>
            )}
            
            <div className="p-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{listing.title}</h1>
              
              <div className="flex items-center justify-between mb-6">
                <div className="text-3xl font-bold text-blue-600">
                  ${listing.price}/month
                </div>
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${listing.available ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <span className="text-gray-600">
                    {listing.available ? 'Available' : 'Not Available'}
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center p-3 bg-gray-50 rounded">
                  <div className="text-2xl mb-1">🛏️</div>
                  <div className="font-semibold">{listing.bedrooms}</div>
                  <div className="text-sm text-gray-600">Bedrooms</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded">
                  <div className="text-2xl mb-1">🚿</div>
                  <div className="font-semibold">{listing.bathrooms}</div>
                  <div className="text-sm text-gray-600">Bathrooms</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded">
                  <div className="text-2xl mb-1">📐</div>
                  <div className="font-semibold">{listing.area}</div>
                  <div className="text-sm text-gray-600">Sq Ft</div>
                </div>
              </div>
              
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-3">Description</h2>
                <p className="text-gray-700 leading-relaxed">{listing.description}</p>
              </div>
              
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-3">Amenities</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {listing.amenities.map((amenity, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <span className="text-green-500">✓</span>
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-3">Location</h2>
                <div className="flex items-center text-gray-700">
                  <span className="mr-2">📍</span>
                  <span>{listing.location.address}</span>
                </div>
              </div>
              
              {listing.blockchainHash && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">Blockchain Verification</h3>
                  <p className="text-sm text-blue-700">
                    This listing is verified on Base blockchain
                  </p>
                  <p className="text-xs text-blue-600 mt-1 font-mono">
                    Hash: {listing.blockchainHash}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-lg p-6 sticky top-24">
            <h2 className="text-xl font-semibold mb-4">Landlord Information</h2>
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-gray-300 rounded-full mr-3"></div>
              <div>
                <div className="font-semibold">{listing.landlord.name || 'Anonymous'}</div>
                <div className="text-sm text-gray-600">
                  {listing.landlord.walletAddress}
                </div>
              </div>
            </div>
            
            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-600">Monthly Rent</span>
                <span className="font-semibold">${listing.price}</span>
              </div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-600">Security Deposit</span>
                <span className="font-semibold">${listing.price * 2}</span>
              </div>
            </div>
            
            {isConnected && listing.available ? (
              <button
                onClick={() => setShowDepositModal(true)}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Secure with Smart Contract
              </button>
            ) : !isConnected ? (
              <div className="text-center text-gray-500 py-3">
                Connect wallet to proceed
              </div>
            ) : (
              <div className="text-center text-gray-500 py-3">
                Property not available
              </div>
            )}
            
            <div className="mt-4 text-xs text-gray-500 text-center">
              Deposit protected by smart contract escrow
            </div>
          </div>
        </div>
      </div>
      
      {showDepositModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4">Secure Deposit</h3>
            <div className="mb-4">
              <p className="text-gray-600 mb-2">
                You're about to secure this property with a smart contract deposit.
              </p>
              <div className="bg-gray-50 p-3 rounded">
                <div className="flex justify-between mb-2">
                  <span>Security Deposit:</span>
                  <span className="font-semibold">${listing.price * 2}</span>
                </div>
                <div className="flex justify-between">
                  <span>Service Fee:</span>
                  <span className="font-semibold">${listing.price * 0.02}</span>
                </div>
                <div className="border-t mt-2 pt-2 flex justify-between font-semibold">
                  <span>Total:</span>
                  <span>${listing.price * 2.02}</span>
                </div>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleDepositPayment}
                className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
              >
                Confirm Payment
              </button>
              <button
                onClick={() => setShowDepositModal(false)}
                className="flex-1 bg-gray-200 text-gray-800 py-2 rounded hover:bg-gray-300 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListingDetail;
