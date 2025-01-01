'use client';

import { login, signup } from './actions';
import { useState } from 'react';
import { Mail, Lock, Loader, Home, User } from 'lucide-react';

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [userType, setUserType] = useState<'tenant' | 'landlord'>('tenant');

  const handleAction = async (formData: FormData) => {
    setIsLoading(true);
    try {
      if (isSignUp) {
        formData.append('userType', userType);
        await signup(formData);
      } else {
        await login(formData);
      }
    } catch (error) {
      console.error('Authentication error:', error);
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
              : 'Please enter your details to sign in'
            }
          </p>
        </div>

        {/* Form */}
        <form action={handleAction} className="space-y-6">
          {isSignUp && (
            <div className="grid grid-cols-2 gap-4 mb-4">
              <button
                type="button"
                onClick={() => setUserType('tenant')}
                className={`p-4 rounded-lg border flex flex-col items-center gap-2 transition-colors ${
                  userType === 'tenant' 
                    ? 'border-blue-600 bg-blue-50' 
                    : 'border-gray-200 hover:border-blue-600'
                }`}
              >
                <Home className={`w-6 h-6 ${userType === 'tenant' ? 'text-blue-600' : 'text-gray-400'}`} />
                <span className={userType === 'tenant' ? 'text-blue-600' : 'text-gray-600'}>Tenant</span>
              </button>
              <button
                type="button"
                onClick={() => setUserType('landlord')}
                className={`p-4 rounded-lg border flex flex-col items-center gap-2 transition-colors ${
                  userType === 'landlord' 
                    ? 'border-blue-600 bg-blue-50' 
                    : 'border-gray-200 hover:border-blue-600'
                }`}
              >
                <User className={`w-6 h-6 ${userType === 'landlord' ? 'text-blue-600' : 'text-gray-400'}`} />
                <span className={userType === 'landlord' ? 'text-blue-600' : 'text-gray-600'}>Landlord</span>
              </button>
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
            className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            {isLoading ? (
              <Loader className="w-5 h-5 animate-spin" />
            ) : (
              isSignUp ? 'Sign Up' : 'Sign In'
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="text-center mt-6">
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-blue-600 hover:text-blue-700 transition-colors"
          >
            {isSignUp 
              ? 'Already have an account? Log in'
              : 'Don\'t have an account? Sign up'
            }
          </button>
        </div>
      </div>
    </div>
  );
}