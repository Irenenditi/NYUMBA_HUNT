import React from 'react';
import { Link } from 'react-router-dom';
import { useWeb3 } from '../hooks/useWeb3';

const Home: React.FC = () => {
  const { isConnected } = useWeb3();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100" style={{background: 'linear-gradient(to bottom right, #eff6ff, #e0e7ff)'}}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6" style={{fontSize: '3rem', fontWeight: 'bold', color: '#111827', marginBottom: '1.5rem'}}>
            Find Your Perfect Home with
            <span className="text-blue-600" style={{color: '#2563eb'}}> Blockchain Security</span>
          </h1>
          
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Nyumba House Hunt connects landlords directly with tenants, 
            eliminating middlemen and providing secure deposit protection 
            through smart contracts on Base Network.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link
              to="/listings"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition"
            >
              Browse Properties
            </Link>
            {isConnected && (
              <Link
                to="/create-listing"
                className="bg-green-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-green-700 transition"
              >
                List Your Property
              </Link>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="text-3xl mb-4">📍</div>
            <h3 className="text-xl font-semibold mb-2">Location-Based Discovery</h3>
            <p className="text-gray-600">
              Find houses near you with GPS-powered search and interactive maps.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="text-3xl mb-4">🔐</div>
            <h3 className="text-xl font-semibold mb-2">Blockchain Security</h3>
            <p className="text-gray-600">
              All listings are secured on Base blockchain with tamper-proof records.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="text-3xl mb-4">🤝</div>
            <h3 className="text-xl font-semibold mb-2">Smart Contract Protection</h3>
            <p className="text-gray-600">
              Deposits held in escrow smart contracts, released only upon agreement.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold mb-4 text-center">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                <span className="text-blue-600 font-bold">1</span>
              </div>
              <h4 className="font-semibold mb-2">Connect Wallet</h4>
              <p className="text-sm text-gray-600">Connect your Web3 wallet to get started</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                <span className="text-blue-600 font-bold">2</span>
              </div>
              <h4 className="font-semibold mb-2">Browse Listings</h4>
              <p className="text-sm text-gray-600">Search properties by location and preferences</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                <span className="text-blue-600 font-bold">3</span>
              </div>
              <h4 className="font-semibold mb-2">Secure Deposit</h4>
              <p className="text-sm text-gray-600">Pay deposit through smart contract escrow</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                <span className="text-blue-600 font-bold">4</span>
              </div>
              <h4 className="font-semibold mb-2">Move In</h4>
              <p className="text-sm text-gray-600">Funds released when both parties confirm</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
