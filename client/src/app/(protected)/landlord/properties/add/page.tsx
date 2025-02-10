'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import apiService from '@/lib/api';
import { trackPropertyUpload, trackError } from '@/lib/gtag';

// ... other imports

export default function AddPropertyPage() {
  const router = useRouter();
  
  const handleSubmit = async (formData: FormData) => {
    try {
      const response = await apiService.landlord.addProperty(formData);
      // Track successful property upload
      trackPropertyUpload(response.data.id);
      router.push('/dashboard');
    } catch (error: any) {
      // Track error
      trackError('property_upload', error.message);
      console.error('Error uploading property:', error);
    }
  };

  // ... rest of the component
} 