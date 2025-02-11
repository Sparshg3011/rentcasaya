export const GA_MEASUREMENT_ID = 'G-GJW02PP6LX';

// Declare global gtag function
declare global {
  interface Window {
    gtag: (
      command: 'config' | 'event',
      targetId: string,
      config?: Record<string, any>
    ) => void;
  }
}

// Log page views
export const pageview = (url: string) => {
  window.gtag('config', GA_MEASUREMENT_ID, {
    page_path: url,
  });
};

// Track events
export const event = ({ action, category, label, value }: {
  action: string;
  category: string;
  label: string;
  value?: number;
}) => {
  window.gtag('event', action, {
    event_category: category,
    event_label: label,
    value: value,
  });
};

// Landlord Events
export const trackPropertyUpload = (propertyId: string) => {
  event({
    action: 'property_upload',
    category: 'Landlord',
    label: propertyId,
  });
};

export const trackPropertyUpdate = (propertyId: string) => {
  event({
    action: 'property_update',
    category: 'Landlord',
    label: propertyId,
  });
};

export const trackApplicationReview = (applicationId: string, status: string) => {
  event({
    action: 'application_review',
    category: 'Landlord',
    label: `${applicationId}_${status}`,
  });
};

// Tenant Events
export const trackPropertyView = (propertyId: string) => {
  event({
    action: 'property_view',
    category: 'Tenant',
    label: propertyId,
  });
};

export const trackPropertyApplication = (propertyId: string) => {
  event({
    action: 'property_application',
    category: 'Tenant',
    label: propertyId,
  });
};

export const trackPropertySearch = (searchQuery: string) => {
  event({
    action: 'property_search',
    category: 'Tenant',
    label: searchQuery,
  });
};

// Profile Events
export const trackProfileUpdate = (userType: 'tenant' | 'landlord') => {
  event({
    action: 'profile_update',
    category: 'Profile',
    label: userType,
  });
};

export const trackProfileView = (userType: 'tenant' | 'landlord') => {
  event({
    action: 'profile_view',
    category: 'Profile',
    label: userType,
  });
};

// Authentication Events
export const trackAuthentication = (action: 'login' | 'signup' | 'logout', userType: 'tenant' | 'landlord') => {
  event({
    action: `auth_${action}`,
    category: 'Authentication',
    label: userType,
  });
};

// Dashboard Events
export const trackDashboardAction = (action: string, userType: 'tenant' | 'landlord') => {
  event({
    action: `dashboard_${action}`,
    category: 'Dashboard',
    label: userType,
  });
};

// Error Events
export const trackError = (errorType: string, errorMessage: string) => {
  event({
    action: 'error',
    category: 'Error',
    label: `${errorType}: ${errorMessage}`,
  });
}; 