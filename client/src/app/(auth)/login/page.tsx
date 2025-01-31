'use client';

import { useState, useEffect, Suspense } from 'react';
import { Mail, Lock, Loader, Home, User as UserIcon } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import apiService from '@/lib/api';

interface AuthResponseData {
  token: string;
}

function LoginContent() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [userType, setUserType] = useState<'tenant' | 'landlord'>('tenant');
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Password validation states
  const [passwordValidation, setPasswordValidation] = useState({
    hasUpperCase: false,
    hasLowerCase: false,
    hasNumber: false,
    hasSpecialChar: false,
    hasMinLength: false,
  });

  useEffect(() => {
    // Handle security errors from recovery flow
    const errorCode = searchParams.get('error');
    const errorMessage = searchParams.get('message');
    
    if (errorCode && errorMessage) {
      setError(decodeURIComponent(errorMessage));
      
      // Clear error params from URL
      const newUrl = window.location.pathname;
      window.history.replaceState(null, '', newUrl);
    }
  }, [searchParams]);

  // Check password strength as user types
  const validatePassword = (value: string) => {
    setPassword(value);
    setPasswordValidation({
      hasUpperCase: /[A-Z]/.test(value),
      hasLowerCase: /[a-z]/.test(value),
      hasNumber: /[0-9]/.test(value),
      hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(value),
      hasMinLength: value.length >= 8,
    });
  };

  // Calculate overall password strength
  const getPasswordStrength = () => {
    const validations = Object.values(passwordValidation);
    const trueCount = validations.filter(Boolean).length;
    if (trueCount === 0) return { strength: 0, color: 'bg-gray-200' };
    if (trueCount <= 2) return { strength: 20, color: 'bg-red-500' };
    if (trueCount === 3) return { strength: 40, color: 'bg-orange-500' };
    if (trueCount === 4) return { strength: 80, color: 'bg-yellow-500' };
    return { strength: 100, color: 'bg-green-500' };
  };

  const handleForgotPassword = async (formData: FormData) => {
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const email = formData.get('email') as string;
      if (!email) {
        setError('Please enter your email address');
        return;
      }

      await apiService.auth.forgotPassword(email, userType);
      setSuccessMessage('Password reset instructions have been sent to your email');
      setIsForgotPassword(false);
    } catch (error: any) {
      console.error('Forgot password error:', error);
      setError(error.response?.data?.error || 'Failed to process password reset request');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = async (formData: FormData) => {
    setIsLoading(true);
    setError(null);
    try {
      const email = formData.get('email') as string;
      const password = formData.get('password') as string;
      const firstName = formData.get('firstName') as string;
      const lastName = formData.get('lastName') as string;

      if (isSignUp) {
        // Validate password requirements before submitting
        const isPasswordValid = Object.values(passwordValidation).every(Boolean);
        if (!isPasswordValid) {
          setError('Please ensure your password meets all requirements');
          setIsLoading(false);
          return;
        }

        const signupData = {
          email,
          password,
          firstName,
          lastName,
          userType: userType
        };

        try {
          const response = userType === 'tenant' 
            ? await apiService.auth.tenantSignup(signupData)
            : await apiService.auth.landlordSignup(signupData);

          // If signup is successful (201 status)
          if (response.status === 201) {
            // Try to login automatically after successful signup
            try {
              const loginResponse = await (userType === 'tenant' 
                ? apiService.auth.tenantLogin(email, password)
                : apiService.auth.landlordLogin(email, password));

              if (loginResponse.data?.token) {
                localStorage.setItem('token', loginResponse.data.token);
                localStorage.setItem('userMode', userType);
                router.push('/dashboard');
              } else {
                setError('Account created successfully. Please log in.');
                setIsSignUp(false); // Switch to login form
              }
            } catch (loginError) {
              setError('Account created successfully. Please log in.');
              setIsSignUp(false); // Switch to login form
            }
          } else {
            setError('Signup failed. Please try again.');
          }
        } catch (error: any) {
          console.error('Signup error:', error.response?.data);
          
          // Handle specific error cases
          if (error.response?.data?.error?.includes('Unique constraint failed on the fields: (`email`)')) {
            setError('An account with this email already exists. Please try logging in instead.');
            // Optionally switch to login form
            setIsSignUp(false);
          } else {
            setError(error.response?.data?.error || error.response?.data?.message || 'Failed to create account');
          }
        }
      } else {
        try {
          const response = await (userType === 'tenant' 
            ? apiService.auth.tenantLogin(email, password)
            : apiService.auth.landlordLogin(email, password));

          if (response.data.token) {
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('userMode', userType);
            router.push('/dashboard');
          } else {
            setError('Invalid credentials');
          }
        } catch (error: any) {
          console.error('Login error details:', error.response?.data);
          localStorage.removeItem('token');
          setError(error.response?.data?.error || 'Invalid credentials');
        }
      }
    } catch (error: any) {
      console.error('Authentication error:', error);
      console.error('Error response:', error.response?.data);
      
      // Show the specific error message from the server
      const errorMessage = error.response?.data?.error || 
                         error.response?.data?.message || 
                         'An error occurred during authentication';
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (isForgotPassword) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
        <div className="w-full max-w-[400px] bg-white p-8 rounded-3xl shadow-sm">
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-semibold">Reset Password</h2>
            <p className="mt-2 text-gray-600">
              Enter your email address and we'll send you instructions to reset your password
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg">
              <p className="font-medium mb-1">Error</p>
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-600 rounded-lg">
              <p className="font-medium mb-1">Success</p>
              <p className="text-sm">{successMessage}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={(e) => {
            e.preventDefault();
            handleForgotPassword(new FormData(e.currentTarget));
          }} className="space-y-6">
            {/* User Type Selection */}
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

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader className="w-5 h-5 animate-spin" />
              ) : (
                'Send Reset Instructions'
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="text-center mt-6">
            <button
              type="button"
              onClick={() => {
                setIsForgotPassword(false);
                setError(null);
                setSuccessMessage(null);
              }}
              className="text-blue-600 hover:text-blue-700 transition-colors"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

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
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg">
            <p className="font-medium mb-1">Error</p>
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Success Message */}
        {successMessage && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-600 rounded-lg">
            <p className="font-medium mb-1">Success</p>
            <p className="text-sm">{successMessage}</p>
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

          {/* Name Fields - Only show during signup */}
          {isSignUp && (
            <div className="space-y-4">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                  First Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UserIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    required
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                    placeholder="Enter your first name"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UserIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    required
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                    placeholder="Enter your last name"
                  />
                </div>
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
                  value={password}
                  onChange={(e) => validatePassword(e.target.value)}
                  className={`block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent ${
                    isSignUp && password && getPasswordStrength().strength === 100 ? 'border-green-500' : ''
                  }`}
                  placeholder="Enter your password"
                />
              </div>

              {/* Password strength indicator and requirements - Only show during signup */}
              {isSignUp && (
                <div className="mt-2 space-y-2">
                  {/* Strength bar */}
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-300 ${getPasswordStrength().color}`}
                      style={{ width: `${getPasswordStrength().strength}%` }}
                    />
                  </div>

                  {/* Requirements list */}
                  <div className="space-y-1 text-sm">
                    <p className={`flex items-center gap-1 ${passwordValidation.hasMinLength ? 'text-green-600' : 'text-gray-500'}`}>
                      <span className={`text-xs ${passwordValidation.hasMinLength ? 'text-green-600' : 'text-gray-400'}`}>
                        {passwordValidation.hasMinLength ? '✓' : '○'}
                      </span>
                      At least 8 characters
                    </p>
                    <p className={`flex items-center gap-1 ${passwordValidation.hasUpperCase ? 'text-green-600' : 'text-gray-500'}`}>
                      <span className={`text-xs ${passwordValidation.hasUpperCase ? 'text-green-600' : 'text-gray-400'}`}>
                        {passwordValidation.hasUpperCase ? '✓' : '○'}
                      </span>
                      One uppercase letter
                    </p>
                    <p className={`flex items-center gap-1 ${passwordValidation.hasLowerCase ? 'text-green-600' : 'text-gray-500'}`}>
                      <span className={`text-xs ${passwordValidation.hasLowerCase ? 'text-green-600' : 'text-gray-400'}`}>
                        {passwordValidation.hasLowerCase ? '✓' : '○'}
                      </span>
                      One lowercase letter
                    </p>
                    <p className={`flex items-center gap-1 ${passwordValidation.hasNumber ? 'text-green-600' : 'text-gray-500'}`}>
                      <span className={`text-xs ${passwordValidation.hasNumber ? 'text-green-600' : 'text-gray-400'}`}>
                        {passwordValidation.hasNumber ? '✓' : '○'}
                      </span>
                      One number
                    </p>
                    <p className={`flex items-center gap-1 ${passwordValidation.hasSpecialChar ? 'text-green-600' : 'text-gray-500'}`}>
                      <span className={`text-xs ${passwordValidation.hasSpecialChar ? 'text-green-600' : 'text-gray-400'}`}>
                        {passwordValidation.hasSpecialChar ? '✓' : '○'}
                      </span>
                      One special character
                    </p>
                  </div>
                </div>
              )}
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

        {/* Add Forgot Password link before the footer */}
        {!isSignUp && (
          <div className="text-center mt-4">
            <button
              type="button"
              onClick={() => {
                setIsForgotPassword(true);
                setError(null);
              }}
              className="text-blue-600 hover:text-blue-700 transition-colors text-sm"
            >
              Forgot your password?
            </button>
          </div>
        )}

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

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}