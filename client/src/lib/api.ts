import axios from 'axios';
import type { TenantProfile } from '@/types/tenant';

interface AuthResponseData {
  token: string;
  supabaseId?: string;
}

interface UserData {
  email: string;
  password: string;
  name?: string;
  userType?: 'tenant' | 'landlord';
}

export interface PropertyData {
  address: string;
  price: number;
  bedrooms: number;
  description?: string;
  bathrooms?: number;
  lat?: number;
  lng?: number;
  photos?: string[] | null;
  isLeased?: boolean;
}

export interface PropertyResponse extends PropertyData {
  id: string;
  landlordId: string;
  createdAt: string;
  updatedAt: string;
}

export interface LandlordProfile {
  landlordId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  verified: boolean;
  profileImage: string | null;
  socialLinks: {
    linkedin: string | null;
    facebook: string | null;
    instagram: string | null;
    website: string | null;
  };
  businessInfo: {
    companyName: string | null;
    businessAddress: string | null;
    taxId: string | null;
  };
  bankInfo: {
    bankName: string | null;
    accountNumber: string | null;
    routingNumber: string | null;
    accountName: string | null;
    eTransferEmail: string | null;
    eTransferPhone: string | null;
    preferredPaymentMethod: string | null;
  };
  profile: {
    bio: string | null;
    yearsOfExperience: number | null;
  };
  properties: PropertyResponse[];
}

export interface VerificationStatusResponse {
  status: string;
  lastVerified?: string;
}

export interface PlaidInitResponse {
  linkToken: string;
}

export interface UploadDocumentsResponse {
  documents: {
    id: string;
    bankStatement: string;
    form410: string;
  };
}

// Get the API URL based on environment
const getApiUrl = () => {
  if (typeof window === 'undefined') return process.env.NEXT_PUBLIC_API_URL || '';
  
  return window.location.hostname === 'localhost' 
    ? 'http://localhost:4000'
    : 'https://rentcasaya-server.vercel.app';
};

// Create axios instance with default config
const api = axios.create({
  baseURL: getApiUrl(),
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add request interceptor to include auth token and supabase ID
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  const supabaseId = localStorage.getItem('supabaseId');
  
  // Ensure headers object exists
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

// Add response interceptor for error handling
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('supabaseId');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Create a separate instance for public endpoints
const publicApi = axios.create({
  baseURL: getApiUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Auth endpoints
const auth = {
  tenantLogin: (email: string, password: string) => 
    api.post<AuthResponseData>('/api/tenant/login', { email, password }),
  tenantSignup: (userData: UserData) => 
    api.post<AuthResponseData>('/api/tenant/signup', { ...userData, userType: 'tenant' }),
  landlordLogin: (email: string, password: string) => 
    api.post<AuthResponseData>('/api/landlord/login', { email, password }),
  landlordSignup: (userData: UserData) => 
    api.post<AuthResponseData>('/api/landlord/signup', { ...userData, userType: 'landlord' }),
  logout: () => {
    const userMode = localStorage.getItem('userMode');
    return api.post(`/api/${userMode}/logout`);
  },
};

// Tenant endpoints
const tenants = {
  // Profile
  getProfile: () => 
    api.get('/api/tenant/profile'),
  updateProfile: (data: any) => 
    api.put('/api/tenant/profile', data),
  updatePaymentInfo: (data: any) => 
    api.put('/api/tenant/payment-info', data),
  uploadProfileImage: (formData: FormData) => 
    api.post('/api/tenant/profile-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  deleteProfileImage: () => 
    api.delete('/api/tenant/profile-image'),

  // Notes
  getNotes: () => 
    api.get('/api/tenant/notes'),
  addNote: (content: string) => 
    api.post('/api/tenant/notes', { content }),
  updateNote: (noteId: string, content: string) => 
    api.put(`/api/tenant/notes/${noteId}`, { content }),
  deleteNote: (noteId: string) => 
    api.delete(`/api/tenant/notes/${noteId}`),

  // Properties
  getAllProperties: () => 
    api.get('/api/tenant/properties'),
  searchProperties: (preferences: any) => 
    api.post('/api/tenant/properties/search', { preferences }),
  filterProperties: (filters: any) => 
    api.get('/api/tenant/properties/filter', { params: filters }),
  getPropertiesForMap: () => 
    api.get('/api/tenant/properties/map'),

  // Applications
  applyToProperty: (propertyId: string, documents: any) => 
    api.post('/api/tenant/applications', { propertyId, documents }),
  uploadApplicationDocuments: (formData: FormData) => 
    api.post<UploadDocumentsResponse>('/api/tenant/applications/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  updateApplicationDocuments: (applicationId: string, formData: FormData) => 
    api.put(`/api/tenant/applications/${applicationId}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  revokeApplication: (applicationId: string) => 
    api.delete(`/api/tenant/applications/${applicationId}`),
  getApplications: () => 
    api.get('/api/tenant/applications'),
  getApplication: (applicationId: string) => 
    api.get(`/api/tenant/applications/${applicationId}`),
  addApplicationNote: (applicationId: string, content: string) => 
    api.post(`/api/tenant/applications/${applicationId}/notes`, { content }),
  getApplicationNotes: (applicationId: string) => 
    api.get(`/api/tenant/applications/${applicationId}/notes`),
  getApplicationsByStatus: (status: 'Pending' | 'Approved' | 'Rejected') => 
    api.get('/api/tenant/applications', { params: { status } }),
  revokeManyApplications: (applicationIds: string[]) => 
    api.post('/api/tenant/applications/revoke-many', { applicationIds }),
  checkApplicationExists: (propertyId: string) =>
    api.get<{ hasApplied: boolean; application: any | null }>(`/api/tenant/applications/check/${propertyId}`),

  // Verification
  initiatePlaidVerification: () => 
    api.post<PlaidInitResponse>('/api/tenant/verify/plaid/init'),
  completePlaidVerification: (publicToken: string) => 
    api.post('/api/tenant/verify/plaid/complete', { public_token: publicToken }),
  getVerificationStatus: () => 
    api.get<VerificationStatusResponse>('/api/tenant/verify/status'),
  createSandboxToken: () => 
    api.post('/api/tenant/verify/plaid/sandbox-token'),

  // Favorites
  addToFavorites: (propertyId: string) => 
    api.post('/api/tenant/favorites', { propertyId }),
  removeFromFavorites: (propertyId: string) => 
    api.delete(`/api/tenant/favorites/${propertyId}`),
  getFavorites: () => 
    api.get<{
      favorites: Array<{
        id: string;
        createdAt: string;
        property: {
          id: string;
          address: string;
          price: number;
          photos: string[];
          bedrooms: number;
          bathrooms: number;
          landlord: {
            firstName: string;
            lastName: string;
            email: string;
            phone: string;
          };
        };
      }>;
    }>('/api/tenant/favorites'),
};

// Landlord endpoints
const landlords = {
  // Profile
  getProfile: () => 
    api.get<LandlordProfile>('/api/landlord/profile').then(response => {
      console.log('API Raw Response:', response); // Debug log
      return response.data;
    }),
  updateProfile: (data: any) => 
    api.put('/api/landlord/profile', data).then(response => {
      console.log('Profile Update Response:', response); // Debug log
      return response.data;
    }),
  updateBankInfo: (data: {
    bankName?: string | null;
    accountNumber?: string | null;
    routingNumber?: string | null;
    accountName?: string | null;
    eTransferEmail?: string | null;
    eTransferPhone?: string | null;
    preferredPaymentMethod?: string | null;
  }) => 
    api.put('/api/landlord/bank-info', data).then(response => {
      console.log('Bank Info Update Response:', response); // Debug log
      return response.data;
    }),
  uploadProfileImage: (formData: FormData) => 
    api.post('/api/landlord/profile-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  deleteProfileImage: () => 
    api.delete('/api/landlord/profile-image'),

  // Properties
  addProperty: (propertyData: PropertyData) => 
    api.post<PropertyResponse>('/api/landlord/properties', propertyData),
  updateProperty: (propertyId: string, propertyData: Partial<PropertyData>) => 
    api.put<PropertyResponse>(`/api/landlord/properties/${propertyId}`, propertyData),
  deleteProperty: (propertyId: string) => 
    api.delete(`/api/landlord/properties/${propertyId}`),
  getProperties: () => 
    api.get('/api/landlord/properties'),
  getProperty: (propertyId: string) => 
    api.get(`/api/landlord/properties/${propertyId}`),
  uploadPropertyPhotos: (propertyId: string, formData: FormData) => 
    api.post(`/api/landlord/properties/${propertyId}/photos`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  deletePropertyPhoto: (propertyId: string, photoUrl: string) => 
    api.delete(`/api/landlord/properties/${propertyId}/photos`, { 
      params: { photoUrl } 
    }),
  
  // Applications
  getPropertyApplications: (propertyId: string, status?: 'Pending' | 'Approved' | 'Rejected') => 
    api.get(`/api/landlord/properties/${propertyId}/applications`, { params: { status } }),
  updateApplicationStatus: (propertyId: string, applicationId: string, status: 'Approved' | 'Rejected') => 
    api.put(`/api/landlord/properties/${propertyId}/applications/${applicationId}`, { status }),
  getApplicationDocuments: (applicationId: string) => 
    api.get(`/api/landlord/applications/${applicationId}/documents`),
  addApplicationNote: (applicationId: string, content: string) => 
    api.post(`/api/landlord/applications/${applicationId}/notes`, { content }),
  getApplicationNotes: (applicationId: string) => 
    api.get(`/api/landlord/applications/${applicationId}/notes`),

  // Reviews
  addTenantReview: (tenantId: string, data: { rating: number; content: string; isPublic: boolean }) => 
    api.post(`/api/landlord/tenants/${tenantId}/reviews`, data),
  getTenantReviews: (tenantId: string) => 
    api.get(`/api/landlord/tenants/${tenantId}/reviews`),
};

// Scoring endpoints
const scoring = {
  calculateScore: (supabaseId: string, propertyId: string) => 
    api.post('/api/scoring/calculate-score', { supabaseId, propertyId }),
  checkCreditScore: () => 
    api.post('/api/scoring/check-credit-score'),
  checkCompatibility: (tenantId: string, propertyId: string) => 
    api.post('/api/scoring/check-compatibility', { tenantId, propertyId }),
};

// Property endpoints (general)
const properties = {
  getAll: () => 
    api.get('/api/properties'),
  search: (filters: any) => 
    api.post('/api/properties/search', filters),
  getPublicProperty: (propertyId: string) =>
    publicApi.get<PropertyResponse>(`/api/properties/${propertyId}/public`),
};

// Profile endpoints
const profiles = {
  // Tenant profiles
  updateTenantProfile: (data: any) => 
    api.put('/api/profile/tenant', data),
  getTenantProfile: () => 
    api.get<TenantProfile>('/api/profile/tenant'),
  uploadProfileImage: (formData: FormData) =>
    api.post<{ url: string }>('/api/profile/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),
  
  // Landlord profiles
  updateLandlordProfile: (data: any) => 
    api.put('/api/profile/landlord', data),
  getLandlordProfile: () => 
    api.get<LandlordProfile>('/api/profile/landlord'),
};

// Export the API object with all endpoints
export default {
  auth,
  tenants,
  landlord: landlords,
  scoring,
  properties,
  profiles,
}; 