import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add request interceptor to include auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  config.headers = config.headers || {};
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

interface LandlordSignupData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
}

interface LandlordLoginData {
  email: string;
  password: string;
}

interface LandlordProfileData {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
}

interface LandlordBankInfoData {
  accountNumber: string;
  routingNumber: string;
  bankName: string;
}

interface PropertyData {
  address: string;
  description: string;
  rent: number;
  bedrooms: number;
  bathrooms: number;
  squareFeet: number;
  amenities: string[];
  availableDate: string;
  leaseLength: number;
  petPolicy: string;
  parkingDetails: string;
  utilityDetails: string;
}

export interface Application {
  id: string;
  propertyId: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
  tenant: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    backgroundCheckStatus: string;
    plaidVerified: boolean;
    identityVerified: boolean;
    bankAccountVerified: boolean;
    verifiedIncome: number;
  };
}

export interface GetPropertyApplicationsResponse {
  applications: Application[];
}

export interface Property {
  id: string;
  address: string;
  price: number;
  bedrooms: number;
  bathrooms?: number;
  description?: string;
  photos?: string[];
  isLeased: boolean;
  createdAt: string;
  updatedAt: string;
  applications: {
    id: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    tenant: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      backgroundCheckStatus: string;
    };
  }[];
}

export interface GetLandlordPropertiesResponse {
  properties: Property[];
}

const landlordApi = {
  // Auth
  signup: (data: LandlordSignupData) => api.post('/api/landlord/signup', data),
  login: (data: LandlordLoginData) => api.post('/api/landlord/login', data),
  
  // Profile
  getProfile: () => api.get('/api/landlord/profile'),
  updateProfile: (data: LandlordProfileData) => api.put('/api/landlord/profile', data),
  updateBankInfo: (data: LandlordBankInfoData) => api.put('/api/landlord/bank-info', data),
  uploadProfileImage: (formData: FormData) => api.post('/api/landlord/profile-image', formData),
  deleteProfileImage: () => api.delete('/api/landlord/profile-image'),
  
  // Properties
  addProperty: (data: PropertyData) => api.post('/api/landlord/properties', data),
  updateProperty: (propertyId: string, data: PropertyData) => api.put(`/api/landlord/properties/${propertyId}`, data),
  deleteProperty: (propertyId: string) => api.delete(`/api/landlord/properties/${propertyId}`),
  getLandlordProperties: () => api.get<GetLandlordPropertiesResponse>('/api/landlord/properties'),
  getLandlordProperty: (propertyId: string) => api.get(`/api/landlord/properties/${propertyId}`),
  uploadPropertyPhotos: (propertyId: string, formData: FormData) => api.post(`/api/landlord/properties/${propertyId}/photos`, formData),
  
  // Applications
  getPropertyApplications: (propertyId: string, status?: string) => api.get<GetPropertyApplicationsResponse>(`/api/landlord/properties/${propertyId}/applications${status ? `?status=${status}` : ''}`),
  updateApplicationStatus: (propertyId: string, applicationId: string, status: string) => api.put(`/api/landlord/properties/${propertyId}/applications/${applicationId}/status`, { status }),
  
  // Lease
  updatePropertyLeaseStatus: (propertyId: string, isLeased: boolean) => api.put(`/api/landlord/properties/${propertyId}/lease-status`, { isLeased }),
};

export default landlordApi; 