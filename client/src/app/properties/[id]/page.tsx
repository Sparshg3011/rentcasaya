'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import apiService from '@/lib/api';
import { trackPropertyView, trackPropertyApplication, trackError } from '@/lib/gtag';

export default function PropertyDetailPage() {
  const { id } = useParams();

  useEffect(() => {
    // Track property view when page loads
    if (id) {
      trackPropertyView(id as string);
    }
  }, [id]);

  const handleApplyToProperty = async () => {
    try {
      await apiService.tenants.applyToProperty(id as string);
      // Track successful application
      trackPropertyApplication(id as string);
    } catch (error: any) {
      // Track error
      trackError('property_application', error.message);
      console.error('Error applying to property:', error);
    }
  };

  // ... rest of the component
} 