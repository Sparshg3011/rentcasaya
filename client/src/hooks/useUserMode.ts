'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';

export default function useUserMode() {
  const [userMode, setUserMode] = useState<'tenant' | 'landlord' | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUserMode = async () => {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('is_landlord')
            .eq('id', user.id)
            .single();

          if (profile) {
            setUserMode(profile.is_landlord ? 'landlord' : 'tenant');
          }
        }
      } catch (error) {
        console.error('Error fetching user mode:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserMode();
  }, []);

  return { userMode, isLoading };
} 