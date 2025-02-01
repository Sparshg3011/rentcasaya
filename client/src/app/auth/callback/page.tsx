'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import apiService from '@/lib/api';
import type { UserData } from '@/lib/api';

export default function AuthCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get the session to check if auth was successful
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (!session) throw new Error('No session found');

        // Get the user type that was selected before OAuth redirect
        const userType = localStorage.getItem('pendingUserType') as 'tenant' | 'landlord';
        if (!userType) throw new Error('User type not found');

        // Get user details from session
        const { user } = session;
        if (!user || !user.email) throw new Error('User data not found');

        // Extract user details from metadata
        const firstName = user.user_metadata?.full_name?.split(' ')[0] || 
                        user.user_metadata?.given_name || 
                        'Unknown';
        const lastName = user.user_metadata?.full_name?.split(' ').slice(1).join(' ') || 
                        user.user_metadata?.family_name || 
                        'Unknown';

        try {
          // Call the appropriate signup endpoint
          if (userType === 'tenant') {
            const signupData: UserData = {
              email: user.email,
              firstName,
              lastName,
              isOAuth: true,
              userType: 'tenant' as const
            };
            
            await apiService.auth.tenantSignup(signupData);
          } else {
            const signupData: UserData = {
              email: user.email,
              firstName,
              lastName,
              isOAuth: true,
              userType: 'landlord' as const
            };
            
            await apiService.auth.landlordSignup(signupData);
          }

          // Store the token and user type
          localStorage.setItem('token', session.access_token);
          localStorage.setItem('userMode', userType);
          
          // Clean up
          localStorage.removeItem('pendingUserType');
          
          // Redirect to dashboard
          router.push('/dashboard');
        } catch (err: any) {
          // If user already exists, just log them in
          if (err.response?.status === 400 && err.response?.data?.error?.includes('already exists')) {
            localStorage.setItem('token', session.access_token);
            localStorage.setItem('userMode', userType);
            localStorage.removeItem('pendingUserType');
            router.push('/dashboard');
          } else {
            throw err;
          }
        }
      } catch (err: any) {
        setError(err.response?.data?.error || err.message || 'Authentication failed');
        setTimeout(() => router.push('/login'), 3000);
      }
    };

    handleCallback();
  }, [router]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
        <div className="w-full max-w-[400px] bg-white p-8 rounded-3xl shadow-sm">
          <div className="text-center">
            <h2 className="text-3xl font-semibold text-red-600">Authentication Failed</h2>
            <p className="mt-2 text-gray-600">
              {error}. Redirecting you back to login...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
      <div className="w-full max-w-[400px] bg-white p-8 rounded-3xl shadow-sm">
        <div className="text-center">
          <h2 className="text-3xl font-semibold text-blue-600">Setting up your account...</h2>
          <p className="mt-2 text-gray-600">
            Please wait while we complete your registration.
          </p>
        </div>
      </div>
    </div>
  );
} 