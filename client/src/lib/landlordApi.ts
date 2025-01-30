import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add request interceptor to include auth token and supabase ID
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  const supabaseId = localStorage.getItem('supabaseId');
  
  config.headers = config.headers || {};
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  if (supabaseId) {
    config.headers['x-supabase-id'] = supabaseId;
  }
  
  return config;
}, (error) => {
  return Promise.reject(error);
});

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
}

export interface GetPropertiesResponse {
  properties: Property[];
}

const landlordApi = {
  // Applications
  getPropertyApplications: (propertyId: string, status?: 'Pending' | 'Approved' | 'Rejected') => 
    api.get<{ applications: Application[] }>(`/api/landlord/properties/${propertyId}/applications`, { 
      params: { status } 
    }),

  updateApplicationStatus: (propertyId: string, applicationId: string, status: 'Approved' | 'Rejected') => 
    api.put(`/api/landlord/properties/${propertyId}/applications/${applicationId}`, { status }),

  getApplicationDocuments: (applicationId: string) => 
    api.get(`/api/landlord/applications/${applicationId}/documents`),

  // Properties
  getLandlordProperties: () => 
    api.get<GetPropertiesResponse>('/api/landlord/properties'),

  addProperty: (propertyData: Omit<Property, 'id' | 'photos' | 'isLeased' | 'createdAt' | 'updatedAt'>) =>
    api.post<{ data: Property }>('/api/landlord/property', propertyData),

  uploadPropertyPhotos: (propertyId: string, photos: FormData) => {
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    };
    return api.post(`/api/landlord/properties/${propertyId}/photos`, photos, config);
  },
};

export default landlordApi; 