'use client';

import { useState } from 'react';
import VerificationStatus from '@/components/VerificationStatus';
import PlaidVerificationButton from '@/components/PlaidVerificationButton';
import apiService from '@/lib/api';

export default function TestVerificationPage() {
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [testResult, setTestResult] = useState<string>('');
  const [testCalendlyUrl, setTestCalendlyUrl] = useState('https://calendly.com/sparshgupta643');

  const testProperty = {
    calendlyLink: "https://calendly.com/test-landlord/property-viewing",
    address: "123 Test Street, Toronto, ON"
  };

  const testCalendlyValidation = async () => {
    try {
      setTestResult('Testing...');
      
      // Test with a minimal property payload
      const testPropertyData = {
        address: '123 Test Street',
        city: 'Toronto',
        state: 'ON',
        postalCode: 'M5S 1A1',
        country: 'Canada',
        price: 2000,
        propertyType: 'Apartment',
        style: 'Modern',
        floorNumber: 5,
        unitNumber: '501',
        availableDate: new Date().toISOString(),
        bedrooms: 2,
        bathrooms: 1,
        hasParking: false,
        heatingAndAC: 'Both',
        laundryType: 'In-Unit',
        hasMicrowave: true,
        hasRefrigerator: true,
        isPetFriendly: false,
        description: 'Test property for Calendly validation',
        calendlyLink: testCalendlyUrl,
        lat: 43.6532,
        lng: -79.3832
      };

      console.log('Testing with property data:', testPropertyData);
      
      const response = await apiService.landlord.addProperty(testPropertyData);
      console.log('API Response:', response);
      
      if (response.data) {
        setTestResult(`✅ Success! Property created with ID: ${response.data.id}. Calendly URL accepted.
        
⚠️ IMPORTANT: Test property created successfully but NOT auto-deleted for safety. 
Please manually delete the test property from your properties list if needed.`);
      } else {
        setTestResult('❌ Unexpected response format');
      }
    } catch (error: any) {
      console.error('Test error:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Unknown error';
      setTestResult(`❌ Error: ${errorMessage}`);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-8">Verification & Scheduling Test</h1>
      
      {/* Calendly URL Test Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Calendly URL Validation Test</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Test Calendly URL:
            </label>
            <input
              type="url"
              value={testCalendlyUrl}
              onChange={(e) => setTestCalendlyUrl(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              placeholder="https://calendly.com/your-username"
            />
          </div>
          <button
            onClick={testCalendlyValidation}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Test Property Creation with Calendly URL
          </button>
          {testResult && (
            <div className={`p-3 rounded-lg ${testResult.startsWith('✅') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
              <pre className="whitespace-pre-wrap text-sm">{testResult}</pre>
            </div>
          )}
        </div>
      </div>
      
      {/* Verification Status Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Current Verification Status</h2>
        <VerificationStatus 
          onVerificationRequired={() => setShowVerificationModal(true)}
          showButton={true}
          className="mb-4"
        />
      </div>

      {/* Test Schedule Viewing Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Schedule Viewing Test</h2>
        <p className="text-gray-600 mb-4">
          Test property: {testProperty.address}
        </p>
        
        <VerificationStatus 
          onVerificationRequired={() => setShowVerificationModal(true)}
          showButton={false}
          className="mb-4"
        />

        <button
          onClick={() => {
            // Simulate the same logic as in property detail page
            window.open(testProperty.calendlyLink, '_blank');
          }}
          className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          Test Schedule Viewing
        </button>
      </div>

      {/* Manual Verification Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold mb-4">Manual Verification Test</h2>
        <p className="text-gray-600 mb-4">
          Test the verification process manually:
        </p>
        <PlaidVerificationButton 
          onSuccess={() => {
            alert('Verification successful! Page should refresh verification status.');
            window.location.reload();
          }}
        />
      </div>

      {/* Verification Modal */}
      {showVerificationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4">Verification Required</h3>
            <p className="text-gray-600 mb-6">
              To schedule property viewings, you need to verify your identity and income through Plaid.
            </p>
            <div className="space-y-4">
              <PlaidVerificationButton onSuccess={() => {
                setShowVerificationModal(false);
                window.location.reload();
              }} />
              <button
                onClick={() => setShowVerificationModal(false)}
                className="w-full py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 