'use client';

import { useState } from 'react';
import { Mail, Lock, Loader, Home, User as UserIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import apiService from '@/lib/api';

interface AuthResponseData {
  token: string;
  supabaseId?: string;
}

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [userType, setUserType] = useState<'tenant' | 'landlord'>('tenant');
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleAction = async (formData: FormData) => {
    setIsLoading(true);
    setError(null);
    try {
      const email = formData.get('email') as string;
      const password = formData.get('password') as string;
      const name = formData.get('name') as string;

      if (isSignUp) {
        const response = userType === 'tenant' 
          ? await apiService.auth.tenantSignup({ email, password, name })
          : await apiService.auth.landlordSignup({ email, password, name });

        console.log('Signup response:', response);

        if (response.status === 201 || (response.data && response.data.token)) {
          if (response.data?.token) {
            localStorage.setItem('token', response.data.token);
            if (response.data.supabaseId) {
              localStorage.setItem('supabaseId', response.data.supabaseId);
            }
          }
          localStorage.setItem('userMode', userType);
          router.push('/dashboard');
        } else {
          setError('Invalid response from server');
        }
      } else {
        try {
          const response = userType === 'tenant'
            ? await apiService.auth.tenantLogin(email, password)
            : await apiService.auth.landlordLogin(email, password);

          if (response.data?.token) {
            localStorage.setItem('token', response.data.token);
            if (response.data.supabaseId) {
              localStorage.setItem('supabaseId', response.data.supabaseId);
            }

            try {
              const profileResponse = userType === 'tenant'
                ? await apiService.profiles.getTenantProfile()
                : await apiService.profiles.getLandlordProfile();

              if (profileResponse.data) {
                localStorage.setItem('userMode', userType);
                router.push(userType === 'tenant' ? '/properties' : '/dashboard');
              } else {
                localStorage.removeItem('token');
                localStorage.removeItem('supabaseId');
                setError(`This account is not registered as a ${userType}`);
              }
            } catch (profileError) {
              localStorage.removeItem('token');
              localStorage.removeItem('supabaseId');
              setError(`This account is not registered as a ${userType}`);
            }
          } else {
            setError('Invalid credentials');
          }
        } catch (error) {
          console.error('Login error:', error);
          setError('Invalid credentials');
        }
      }
    } catch (error: any) {
      console.error('Authentication error:', error);
      setError(error.response?.data?.message || 'An error occurred during authentication');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
      <div className="w-full max-w-[400px] bg-white p-8 rounded-3xl shadow-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-semibold">
            {isSignUp ? 'Create an account' : 'Welcome back'}
          </h2>
          <p className="mt-2 text-gray-600">
            {isSignUp 
              ? 'Sign up to start your journey with CasaYa'
              : 'Please enter your details to login'
            }
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={(e) => {
          e.preventDefault();
          handleAction(new FormData(e.currentTarget));
        }} className="space-y-6">
          {/* User Type Selection - Show for both login and signup */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              I am a:
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setUserType('tenant')}
                className={`p-4 rounded-lg border flex flex-col items-center gap-2 transition-all ${
                  userType === 'tenant' 
                    ? 'border-blue-600 bg-blue-50 shadow-sm' 
                    : 'border-gray-200 hover:border-blue-600 hover:bg-gray-50'
                }`}
              >
                <Home className={`w-6 h-6 ${userType === 'tenant' ? 'text-blue-600' : 'text-gray-400'}`} />
                <span className={`font-medium ${userType === 'tenant' ? 'text-blue-600' : 'text-gray-600'}`}>
                  Tenant
                </span>
              </button>
              <button
                type="button"
                onClick={() => setUserType('landlord')}
                className={`p-4 rounded-lg border flex flex-col items-center gap-2 transition-all ${
                  userType === 'landlord' 
                    ? 'border-blue-600 bg-blue-50 shadow-sm' 
                    : 'border-gray-200 hover:border-blue-600 hover:bg-gray-50'
                }`}
              >
                <UserIcon className={`w-6 h-6 ${userType === 'landlord' ? 'text-blue-600' : 'text-gray-400'}`} />
                <span className={`font-medium ${userType === 'landlord' ? 'text-blue-600' : 'text-gray-600'}`}>
                  Landlord
                </span>
              </button>
            </div>
          </div>

          {/* Name Field - Only show during signup */}
          {isSignUp && (
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  placeholder="Enter your full name"
                />
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  placeholder="Enter your password"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <Loader className="w-5 h-5 animate-spin" />
            ) : (
              isSignUp ? 'Sign Up' : 'Login'
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="text-center mt-6">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError(null);
            }}
            className="text-blue-600 hover:text-blue-700 transition-colors"
          >
            {isSignUp 
              ? 'Already have an account? Login'
              : 'Don\'t have an account? Sign up'
            }
          </button>
        </div>
      </div>
    </div>
  );
}