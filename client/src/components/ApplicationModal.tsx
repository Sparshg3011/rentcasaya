import React from 'react';
import { X, CheckCircle, AlertCircle } from 'lucide-react';

interface ApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  application: any;
}

export default function ApplicationModal({ isOpen, onClose, application }: ApplicationModalProps) {
  if (!isOpen) return null;

  const aiAnalysis = {
    creditScore: {
      status: 'good',
      message: 'Credit score is above average, indicating good financial responsibility.'
    },
    backgroundCheck: {
      status: 'clear',
      message: 'No concerning records found in background check.'
    },
    incomeVerification: {
      status: 'verified',
      message: 'Income is 3x the monthly rent, meeting standard requirements.'
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start mb-6">
          <h2 className="text-2xl font-semibold">Application Review</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-8">
          {/* Personal Information */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-600">Full Name</p>
                <p className="font-medium">{application.name}</p>
              </div>
              <div>
                <p className="text-gray-600">Occupation</p>
                <p className="font-medium">{application.occupation}</p>
              </div>
              <div>
                <p className="text-gray-600">Current Address</p>
                <p className="font-medium">{application.currentAddress}</p>
              </div>
              <div>
                <p className="text-gray-600">Annual Income</p>
                <p className="font-medium">{application.income}</p>
              </div>
            </div>
          </div>

          {/* AI Analysis */}
          <div>
            <h3 className="text-lg font-semibold mb-4">AI Analysis</h3>
            <div className="space-y-4">
              {Object.entries(aiAnalysis).map(([key, value]) => (
                <div key={key} className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                  {value.status === 'good' || value.status === 'clear' || value.status === 'verified' ? (
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0" />
                  )}
                  <div>
                    <p className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                    <p className="text-gray-600">{value.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
