'use client';

import { useState, useEffect } from 'react';
import apiService from '@/lib/api';

export default function useUserMode() {
  const [userMode, setUserMode] = useState<'tenant' | 'landlord' | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUserMode = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          const storedUserMode = localStorage.getItem('userMode') as 'tenant' | 'landlord' | null;
          
          if (storedUserMode === 'landlord') {
            const response = await apiService.profiles.getLandlordProfile();
            if (response.data) {
              setUserMode('landlord');
            } else {
              // If verification fails, clear auth data and redirect
              localStorage.removeItem('token');
              localStorage.removeItem('supabaseId');
              localStorage.removeItem('userMode');
              window.location.href = '/login';
            }
          } else if (storedUserMode === 'tenant') {
            const response = await apiService.profiles.getTenantProfile();
            if (response.data) {
              setUserMode('tenant');
            } else {
              // If verification fails, clear auth data and redirect
              localStorage.removeItem('token');
              localStorage.removeItem('supabaseId');
              localStorage.removeItem('userMode');
              window.location.href = '/login';
            }
          } else {
            // If no stored mode, clear auth data and redirect
            localStorage.removeItem('token');
            localStorage.removeItem('supabaseId');
            localStorage.removeItem('userMode');
            window.location.href = '/login';
          }
        }
      } catch (error) {
        console.error('Error fetching user mode:', error);
        // On error, clear auth data and redirect
        localStorage.removeItem('token');
        localStorage.removeItem('supabaseId');
        localStorage.removeItem('userMode');
        window.location.href = '/login';
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserMode();
  }, []);

  return { userMode, isLoading };
} 