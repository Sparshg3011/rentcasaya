import axios from 'axios';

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
  amenities?: string[];
  photos?: string[];
}

export interface PropertyResponse extends PropertyData {
  id: string;
  photos: string[];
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

// Get the API URL based on environment
const getApiUrl = () => {
  const env = process.env.NEXT_PUBLIC_ENV || 'local';
  const baseUrl = env === 'local' 
    ? process.env.NEXT_PUBLIC_API_URL_LOCAL 
    : process.env.NEXT_PUBLIC_API_URL_PROD;
    
  // In production, we want to hit the backend server directly
  return baseUrl;
};

// Create axios instance with default config
const api = axios.create({
  baseURL: getApiUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
      config.headers['x-supabase-id'] = localStorage.getItem('supabaseId') || '';
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only redirect on 401 if we're not already on an auth page
    if (error.response?.status === 401 && !window.location.pathname.includes('/login')) {
      localStorage.removeItem('token');
      localStorage.removeItem('supabaseId');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
const auth = {
  tenantLogin: (email: string, password: string) => 
    api.post<AuthResponseData>('/tenant/login', { email, password }),
  tenantSignup: (userData: UserData) => 
    api.post<AuthResponseData>('/tenant/signup', { ...userData, userType: 'tenant' }),
  landlordLogin: (email: string, password: string) => 
    api.post<AuthResponseData>('/landlord/login', { email, password }),
  landlordSignup: (userData: UserData) => 
    api.post<AuthResponseData>('/landlord/signup', { ...userData, userType: 'landlord' }),
  logout: () => {
    const userMode = localStorage.getItem('userMode');
    return api.post(`/${userMode}/logout`);
  },
};

// Tenant endpoints
const tenants = {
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

  // Notes
  getNotes: () => 
    api.get('/tenant/notes'),
  addNote: (content: string) => 
    api.post('/tenant/notes', { content }),
  updateNote: (noteId: string, content: string) => 
    api.put(`/tenant/notes/${noteId}`, { content }),
  deleteNote: (noteId: string) => 
    api.delete(`/tenant/notes/${noteId}`),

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
const landlords = {
  // Profile
  getProfile: () => 
    api.get<LandlordProfile>('/landlord/profile').then(response => {
      console.log('API Raw Response:', response); // Debug log
      return response.data;
    }),
  updateProfile: (data: any) => 
    api.put('/landlord/profile', data).then(response => {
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
    api.put('/landlord/bank-info', data).then(response => {
      console.log('Bank Info Update Response:', response); // Debug log
      return response.data;
    }),
  uploadProfileImage: (formData: FormData) => 
    api.post('/landlord/profile-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  deleteProfileImage: () => 
    api.delete('/landlord/profile-image'),

  // Properties
  addProperty: (propertyData: PropertyData) => 
    api.post<PropertyResponse>('/landlord/properties', propertyData),
  updateProperty: (propertyId: string, propertyData: Partial<PropertyData>) => 
    api.put<PropertyResponse>(`/landlord/properties/${propertyId}`, propertyData),
  deleteProperty: (propertyId: string) => 
    api.delete(`/landlord/properties/${propertyId}`),
  getProperties: () => 
    api.get('/landlord/properties'),
  getProperty: (propertyId: string) => 
    api.get<PropertyResponse>(`/landlord/properties/${propertyId}`).then(response => response.data),
};

// Scoring endpoints
const scoring = {
  calculateScore: (supabaseId: string, propertyId: string) => 
    api.post('/scoring/calculate-score', { supabaseId, propertyId }),
  checkCreditScore: () => 
    api.post('/scoring/check-credit-score'),
  checkCompatibility: (tenantId: string, propertyId: string) => 
    api.post('/scoring/check-compatibility', { tenantId, propertyId }),
};

// Property endpoints (general)
const properties = {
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
const profiles = {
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

// Export the API object with all endpoints
export default {
  auth,
  tenants,
  landlord: landlords,
  scoring,
  properties,
  profiles,
}; 