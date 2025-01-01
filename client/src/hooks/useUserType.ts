import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';

export function useUserType() {
  const [userType, setUserType] = useState<'tenant' | 'landlord' | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchUserType() {
      const supabase = createClient();
      
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('is_landlord')
          .eq('id', user.id)
          .single();

        if (profile) {
          setUserType(profile.is_landlord ? 'landlord' : 'tenant');
        }
      }
      
      setIsLoading(false);
    }

    fetchUserType();
  }, []);

  return { userType, isLoading };
} 