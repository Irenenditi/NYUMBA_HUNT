import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../hooks/useWeb3';
import { User, Listing, RentalAgreement } from '../types';
import {getUser, getUserListings, getUserRentals} from '../services';

const Profile: React.FC = () => {
  const { account, isConnected } = useWeb3();
  const [user, setUser] = useState<User | null>(null);
  const [userListings, setUserListings] = useState<Listing[]>([]);
  const [rentalAgreements, setRentalAgreements] = useState<RentalAgreement[]>([]);
  const [activeTab, setActiveTab] = useState<'listings' | 'agreements'>('listings');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isConnected && account) {
      fetchUserData();
    }
  }, [isConnected, account]);

  const fetchUserData = async () => {
    if (!account) return;
    
    try {
      setLoading(true);
      
      // Fetch user data
      let userData = null;
      try {
        userData = await getUser(account);
      } catch (error: any) {
        if (error.response?.status === 404) {
          // User doesn't exist, create a default user object
          userData = {
            id: account,
            wallet_address: account,
            name: null,
            email: null,
            role: 'tenant',
            created_at: new Date().toISOString()
          };
        } else {
          throw error;
        }
      }
      
      // Transform user data to match frontend interface
      const transformedUser: User = {
        id: userData.id,
        walletAddress: userData.wallet_address,
        name: userData.name,
        email: userData.email,
        role: userData.role,
        createdAt: userData.created_at
      };
      
      // Fetch user's listings
      let listingsData = [];
      try {
        const listingsResponse = await getUserListings(userData.id);
        listingsData = listingsResponse.listings || [];
      } catch (error) {
        console.error('Error fetching user listings:', error);
      }
      
      // Transform listings data
      const transformedListings: Listing[] = listingsData.map((item: any) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        price: parseFloat(item.price),
        currency: item.currency || 'USD',
        location: {
          address: item.address,
          latitude: item.location?.coordinates?.[1] || 0,
          longitude: item.location?.coordinates?.[0] || 0
        },
        propertyType: item.property_type,
        bedrooms: item.bedrooms,
        bathrooms: parseFloat(item.bathrooms),
        area: item.area,
        amenities: item.amenities || [],
        images: [], // TODO: Implement images
        landlordId: item.landlord_id,
        landlord: transformedUser,
        available: item.available,
        createdAt: item.created_at,
        blockchainHash: item.blockchain_hash
      }));
      
      // Fetch user's rental agreements
      let rentalsData = [];
      try {
        const rentalsResponse = await getUserRentals(userData.id);
        rentalsData = rentalsResponse.rentals || [];
      } catch (error) {
        console.error('Error fetching user rentals:', error);
      }
      
      // Transform rental agreements
      const transformedAgreements: RentalAgreement[] = rentalsData.map((item: any) => ({
        id: item.id,
        listingId: item.listing_id,
        tenantId: item.tenant_id,
        landlordId: item.landlord_id,
        depositAmount: parseFloat(item.deposit_amount),
        startDate: item.start_date,
        endDate: item.end_date,
        status: item.status,
        smartContractAddress: item.smart_contract_address,
        createdAt: item.created_at
      }));
      
      setUser(transformedUser);
      setUserListings(transformedListings);
      setRentalAgreements(transformedAgreements);
    } catch (error: any) {
      console.error('Error fetching user data:', error);
      // Set empty state on error
      setUser(null);
      setUserListings([]);
      setRentalAgreements([]);
    } finally {
      setLoading(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <h2 className="text-xl font-semibold text-yellow-800 mb-2">Wallet Required</h2>
          <p className="text-yellow-700">Please connect your wallet to view your profile</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
        <div className="flex items-center space-x-4">
          <div className="w-20 h-20 bg-gray-300 rounded-full"></div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {user?.name || 'Anonymous User'}
            </h1>
            <p className="text-gray-600">{user?.email}</p>
            <p className="text-sm text-gray-500">{user?.walletAddress}</p>
            <div className="mt-2">
              <span className="inline-block px-3 py-1 text-xs font-semibold text-blue-800 bg-blue-100 rounded-full">
                {user?.role === 'landlord' ? 'Landlord' : 'Tenant'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white shadow-lg rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('listings')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'listings'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              My Listings ({userListings.length})
            </button>
            <button
              onClick={() => setActiveTab('agreements')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'agreements'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Rental Agreements ({rentalAgreements.length})
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'listings' && (
            <div>
              {userListings.length > 0 ? (
                <div className="grid gap-4">
                  {userListings.map((listing) => (
                    <div key={listing.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900">{listing.title}</h3>
                          <p className="text-gray-600 mt-1">{listing.description}</p>
                          <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                            <span>📍 {listing.location.address}</span>
                            <span>🛏️ {listing.bedrooms} bed</span>
                            <span>🚿 {listing.bathrooms} bath</span>
                            <span className="font-semibold text-blue-600">${listing.price}/mo</span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${
                            listing.available
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {listing.available ? 'Available' : 'Rented'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">You haven't created any listings yet.</p>
                  <button className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                    Create Your First Listing
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'agreements' && (
            <div>
              {rentalAgreements.length > 0 ? (
                <div className="grid gap-4">
                  {rentalAgreements.map((agreement) => (
                    <div key={agreement.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900">
                            Rental Agreement #{agreement.id}
                          </h3>
                          <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-gray-500">Deposit Amount:</span>
                              <span className="ml-2 font-semibold">${agreement.depositAmount}</span>
                            </div>
                            <div>
                              <span className="text-gray-500">Period:</span>
                              <span className="ml-2 font-semibold">
                                {agreement.startDate} to {agreement.endDate}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">Status:</span>
                              <span className={`ml-2 px-2 py-1 text-xs font-semibold rounded ${
                                agreement.status === 'active'
                                  ? 'bg-green-100 text-green-800'
                                  : agreement.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {agreement.status}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">Smart Contract:</span>
                              <span className="ml-2 font-mono text-xs">
                                {agreement.smartContractAddress}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">You don't have any rental agreements yet.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
