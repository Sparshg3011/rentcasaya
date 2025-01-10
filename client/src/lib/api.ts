import axios from 'axios';
import type { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';

// Create axios instance with default config
const api: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important for handling cookies/sessions
});

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
      config.headers['x-supabase-id'] = localStorage.getItem('supabaseId') || '';
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling common errors
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('token');
      localStorage.removeItem('supabaseId');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const auth = {
  tenantLogin: (email: string, password: string) => 
    api.post('/tenant/login', { email, password }),
  tenantSignup: (userData: any) => 
    api.post('/tenant/signup', userData),
  landlordLogin: (email: string, password: string) => 
    api.post('/landlord/login', { email, password }),
  landlordSignup: (userData: any) => 
    api.post('/landlord/signup', userData),
  logout: () => 
    api.post('/auth/logout'),
};

// Tenant endpoints
export const tenants = {
  // Profile
  getProfile: () => 
    api.get('/tenant/profile'),
  updateProfile: (data: any) => 
    api.put('/tenant/profile', data),
  updatePaymentInfo: (data: any) => 
    api.put('/tenant/payment-info', data),
  uploadProfileImage: (formData: FormData) => 
    api.post('/tenant/profile-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  deleteProfileImage: () => 
    api.delete('/tenant/profile-image'),

  // Properties
  getAllProperties: () => 
    api.get('/tenant/properties'),
  searchProperties: (preferences: any) => 
    api.post('/tenant/properties/search', { preferences }),
  filterProperties: (filters: any) => 
    api.get('/tenant/properties/filter', { params: filters }),
  getPropertiesForMap: () => 
    api.get('/tenant/properties/map'),
  addToFavorites: (propertyId: string) => 
    api.post('/tenant/favorites', { propertyId }),

  // Applications
  submitApplication: (propertyId: string, documents: any) => 
    api.post('/tenant/applications', { propertyId, documents }),
  uploadApplicationDocuments: (formData: FormData) => 
    api.post('/tenant/applications/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  updateApplicationDocuments: (applicationId: string, formData: FormData) => 
    api.put(`/tenant/applications/${applicationId}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  revokeApplication: (applicationId: string) => 
    api.delete(`/tenant/applications/${applicationId}`),
  getApplications: () => 
    api.get('/tenant/applications'),
  getApplication: (applicationId: string) => 
    api.get(`/tenant/applications/${applicationId}`),
  addApplicationNote: (applicationId: string, content: string) => 
    api.post(`/tenant/applications/${applicationId}/notes`, { content }),
  getApplicationNotes: (applicationId: string) => 
    api.get(`/tenant/applications/${applicationId}/notes`),

  // Verification
  initiatePlaidVerification: () => 
    api.post('/tenant/verify/plaid/init'),
  completePlaidVerification: (publicToken: string) => 
    api.post('/tenant/verify/plaid/complete', { public_token: publicToken }),
  getVerificationStatus: () => 
    api.get('/tenant/verify/status'),
  createSandboxToken: () => 
    api.post('/tenant/verify/plaid/sandbox-token'),

  // Applications (additional)
  getApplicationsByStatus: (status: 'Pending' | 'Approved' | 'Rejected') => 
    api.get('/tenant/applications', { params: { status } }),
  revokeManyApplications: (applicationIds: string[]) => 
    api.post('/tenant/applications/revoke-many', { applicationIds }),
};

// Landlord endpoints
export const landlords = {
  // Profile
  getProfile: () => 
    api.get('/landlord/profile'),
  updateProfile: (data: any) => 
    api.put('/landlord/profile', data),
  updateBankInfo: (data: any) => 
    api.put('/landlord/bank-info', data),
  uploadProfileImage: (formData: FormData) => 
    api.post('/landlord/profile-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  deleteProfileImage: () => 
    api.delete('/landlord/profile-image'),

  // Properties
  addProperty: (propertyData: any) => 
    api.post('/landlord/property', propertyData),
  updateProperty: (propertyId: string, propertyData: any) => 
    api.put(`/landlord/property/${propertyId}`, propertyData),
  getProperties: () => 
    api.get('/landlord/properties'),
  getProperty: (propertyId: string) => 
    api.get(`/landlord/properties/${propertyId}`),
  
  // Applications
  getPropertyApplications: (propertyId: string, status?: 'Pending' | 'Approved' | 'Rejected') => 
    api.get(`/landlord/properties/${propertyId}/applications`, { params: { status } }),
  updateApplicationStatus: (propertyId: string, applicationId: string, status: 'Approved' | 'Rejected') => 
    api.put(`/landlord/properties/${propertyId}/applications/${applicationId}`, { status }),
  getApplicationDocuments: (applicationId: string) => 
    api.get(`/landlord/applications/${applicationId}/documents`),
  addApplicationNote: (applicationId: string, content: string) => 
    api.post(`/landlord/applications/${applicationId}/notes`, { content }),
  getApplicationNotes: (applicationId: string) => 
    api.get(`/landlord/applications/${applicationId}/notes`),

  // Reviews
  addTenantReview: (tenantId: string, data: { rating: number; content: string; isPublic: boolean }) => 
    api.post(`/landlord/tenants/${tenantId}/reviews`, data),
  getTenantReviews: (tenantId: string) => 
    api.get(`/landlord/tenants/${tenantId}/reviews`),
};

// Scoring endpoints
export const scoring = {
  calculateScore: (supabaseId: string, propertyId: string) => 
    api.post('/scoring/calculate-score', { supabaseId, propertyId }),
  checkCreditScore: () => 
    api.post('/scoring/check-credit-score'),
  checkCompatibility: (tenantId: string, propertyId: string) => 
    api.post('/scoring/check-compatibility', { tenantId, propertyId }),
};

// Property endpoints (general)
export const properties = {
  getAll: () => 
    api.get('/property'),
  search: (filters: any) => 
    api.post('/property/search', filters),
  addToFavorites: (propertyId: string) => 
    api.post('/property/favorites', { propertyId }),
  getFavorites: () => 
    api.get('/property/favorites'),
};

// Profile endpoints (new group)
export const profiles = {
  // Tenant profiles
  updateTenantProfile: (data: any) => 
    api.patch('/profile/tenant', data),
  getTenantProfile: () => 
    api.get('/profile/tenant'),
  
  // Landlord profiles
  updateLandlordProfile: (data: any) => 
    api.patch('/profile/landlord', data),
  getLandlordProfile: () => 
    api.get('/profile/landlord'),
};

export default api; 