// Direct API exports - simplified for module resolution
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Listings API
export const getListings = async (filters?: any) => {
  const params = new URLSearchParams();
  
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && value !== null) {
        params.append(key, value.toString());
      }
    });
  }
  
  const response = await api.get(`/listings?${params}`);
  return response.data;
};

export const getListing = async (id: string) => {
  const response = await api.get(`/listings/${id}`);
  return response.data;
};

export const createListing = async (listingData: any) => {
  const response = await api.post('/listings', listingData);
  return response.data;
};

// Users API
export const getUser = async (walletAddress: string) => {
  const response = await api.get(`/users/wallet/${walletAddress}`);
  return response.data;
};

export const getUserListings = async (userId: string) => {
  const response = await api.get(`/users/${userId}/listings`);
  return response.data;
};

export const getUserRentals = async (userId: string) => {
  const response = await api.get(`/users/${userId}/rentals`);
  return response.data;
};

export default api;
