'use client';

import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle, XCircle, FileText, User, X, Maximize2, Minimize2, Download, UserCheck } from 'lucide-react';
import ApplicationModal from '@/components/ApplicationModal';
import LeaseModal from '@/components/LeaseModal';
import ContractModal from '@/components/ContractModal';
import { clearNotification } from '@/lib/events';
import LeaseSigningModal from '@/components/LeaseSigningModal';
import useUserMode from '@/hooks/useUserMode';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

type Application = {
  id: number;
  name: string;
  property: string;
  date: string;
  status: string;
  landlordName?: string;
  landlordRating?: number;
  responseTime?: string;
  propertyDetails?: {
    rent: string;
    moveInDate: string;
    leaseLength: string;
  };
  creditScore?: number;
  backgroundCheck?: string;
  income?: string;
  occupation?: string;
  currentAddress?: string;
};

type Rental = {
  id: number;
  property: string;
  landlordName?: string;
  name?: string;
  date: string;
  status: string;
  rentDue: string;
  nextPayment: string;
  leaseEnd: string;
};

export default function DashboardPage() {
  const { userMode, isLoading } = useUserMode();
  const [isClient, setIsClient] = useState(false);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [showLeaseModal, setShowLeaseModal] = useState(false);
  const [showContractModal, setShowContractModal] = useState(false);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<any>(null);
  const [contractGenerated, setContractGenerated] = useState(false);
  const [currentStep, setCurrentStep] = useState<'upload' | 'preview'>('upload');
  const [acceptedApplications, setAcceptedApplications] = useState<number[]>([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [showLeaseSigningModal, setShowLeaseSigningModal] = useState(false);
  const [tenantActiveRentals, setTenantActiveRentals] = useState<Rental[]>([]);
  const router = useRouter();

  useEffect(() => {
    setIsClient(true);
    if (userMode === 'landlord') {
      setNotificationCount(1);
    }
  }, [userMode]);

  const isLandlord = userMode === 'landlord';

  // Mock data for tenant view
  const tenantApplications = [
    {
      id: 1,
      name: "Urban Loft Living",
      property: "",
      date: "2024-03-16",
      status: "pending",
      landlordName: "John Smith",
      landlordRating: 4.8,
      responseTime: "Usually responds within 24h",
      propertyDetails: {
        rent: "$2,000/month",
        moveInDate: "April 1, 2024",
        leaseLength: "12 months"
      }
    }
  ];

  const tenantPastApplications = [
    {
      id: 2,
      name: "Sarah Wilson",
      property: "Lakeside Condo",
      date: "2024-02-11",
      status: "rejected",
      landlordName: "Emma Brown"
    },
    {
      id: 3,
      name: "Sarah Wilson",
      property: "Urban Loft",
      date: "2024-01-05",
      status: "expired",
      landlordName: "Michael Davis"
    }
  ];

  const landlordApplications = [
    {
      id: 1,
      name: "John Doe",
      property: "Urban Loft Living",
      date: "2024-03-15",
      status: "pending",
      creditScore: 720,
      backgroundCheck: "clear",
      income: "$80,000",
      occupation: "Marketing Manager",
      currentAddress: "456 Elm St, Toronto"
    }
  ];

  const landlordPastApplications = [
    {
      id: 2,
      name: "Alice Johnson",
      property: "Lakeside Condo",
      date: "2024-02-10",
      status: "rejected"
    },
    {
      id: 3,
      name: "Bob Smith",
      property: "Urban Loft",
      date: "2024-01-05",
      status: "expired"
    }
  ];

  const landlordActiveRentals: Rental[] = [
    {
      id: 1,
      name: "Michael Brown",
      property: "Modern Heights",
      date: "2023-06-01",
      status: "active",
      rentDue: "1st of each month",
      nextPayment: "$1,800",
      leaseEnd: "2024-05-31"
    }
  ];

  const [applications, setApplications] = useState<Application[]>(
    isLandlord ? landlordApplications : tenantApplications
  );

  const pastApplications = isLandlord ? landlordPastApplications : tenantPastApplications;
  const activeRentals = isLandlord ? landlordActiveRentals : tenantActiveRentals;

  const handleAcceptTenant = (applicationId: number) => {
    if (isLandlord) {
      setShowContractModal(true);
    } else {
      setShowLeaseSigningModal(true);
    }
    setNotificationCount(0);
    clearNotification();
  };

  const handleContractGenerated = () => {
    setContractGenerated(true);
    setShowContractModal(false);
    setShowPdfPreview(true);
    setCurrentStep('preview');
  };

  const handlePreviewLease = () => {
    setShowPdfPreview(true);
  };

  const handleBack = () => {
    setShowPdfPreview(false);
    setShowContractModal(true);
    setCurrentStep('upload');
  };

  const handleAcceptInModal = () => {
    setAcceptedApplications(prev => [...prev, applications[0].id]);
  };

  const handleReviewDetails = () => {
    setShowApplicationModal(true);
    setNotificationCount(0);
    clearNotification();
  };

  const handlePaymentSuccess = (applicationId: number) => {
    const application = applications.find(app => app.id === applicationId);
    if (!application) return;

    const newRental = {
      id: Date.now(),
      property: application.property,
      landlordName: application.name,
      date: new Date().toISOString().split('T')[0],
      status: "active",
      rentDue: "1st of each month",
      nextPayment: "$1,800",
      leaseEnd: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0]
    };

    setTenantActiveRentals(prev => [...prev, newRental]);
    setApplications(prev => prev.filter(app => app.id !== applicationId));
  };

  if (isLoading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          {isClient && (
            <>
              <h1 className="text-3xl font-semibold">
                {userMode === 'tenant' ? 'Tenant Dashboard' : 'Landlord Dashboard'}
              </h1>
              {userMode === 'landlord' ? (
                <div className="flex items-center gap-4">
                  <Link
                    href="/profile"
                    className="flex items-center gap-2 px-6 py-2 bg-white text-blue-600 border border-blue-600 rounded-full hover:bg-blue-50 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    <span>My Profile</span>
                  </Link>
                  <Link
                    href="/properties"
                    className="px-6 py-2 bg-white text-blue-600 border border-blue-600 rounded-full hover:bg-blue-50 transition-colors"
                  >
                    My Properties
                  </Link>
                  <button
                    onClick={() => router.push('/properties/upload')}
                    className="px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
                  >
                    Upload Property
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <Link
                    href="/profile"
                    className="flex items-center gap-2 px-6 py-2 bg-white text-blue-600 border border-blue-600 rounded-full hover:bg-blue-50 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    <span>My Profile</span>
                  </Link>
                </div>
              )}
            </>
          )}
          <div className="relative">
            <Bell className="w-6 h-6 text-gray-600" />
            {userMode === 'landlord' && notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
                {notificationCount}
              </span>
            )}
          </div>
        </div>

        {/* Applications Section */}
        <div className="bg-white rounded-3xl p-6 shadow-sm">
          <h2 className="text-2xl font-semibold mb-6">Prospective Applications</h2>
          
          <div className="space-y-4">
            {applications.map((application) => (
              <div 
                key={application.id}
                className="border border-gray-200 rounded-2xl p-6 hover:border-blue-600 transition-colors"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold">{application.name}</h3>
                    <p className="text-gray-600">{application.property}</p>
                  </div>
                  {acceptedApplications.includes(application.id) ? (
                    <div className="space-y-2">
                      <span className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                        <CheckCircle className="w-4 h-4" />
                        Accepted
                      </span>
                      <span className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
                        <User className="w-4 h-4" />
                        Waiting for tenant
                      </span>
                    </div>
                  ) : (
                    userMode === 'tenant' ? (
                      <span className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                        <CheckCircle className="w-4 h-4" />
                        Landlord Accepted
                      </span>
                    ) : (
                      <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
                        New Application
                      </span>
                    )
                  )}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {userMode === 'tenant' ? (
                    <>
                      <div>
                        <p className="text-gray-600 text-sm">Landlord</p>
                        <p className="font-semibold">{application.landlordName}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-sm">Rating</p>
                        <p className="font-semibold">{application.landlordRating}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-sm">Response Time</p>
                        <p className="font-semibold">{application.responseTime}</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <p className="text-gray-600 text-sm">Credit Score</p>
                        <p className="font-semibold">{application.creditScore}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-sm">Background Check</p>
                        <p className="font-semibold text-green-600">{application.backgroundCheck}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-sm">Annual Income</p>
                        <p className="font-semibold">{application.income}</p>
                      </div>
                    </>
                  )}
                  <div>
                    <p className="text-gray-600 text-sm">Application Date</p>
                    <p className="font-semibold">{application.date}</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  {userMode === 'landlord' && (
                    <button
                      onClick={() => handleReviewDetails()}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-full hover:border-blue-600 hover:text-blue-600 transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                      Review Details
                    </button>
                  )}
                  {!acceptedApplications.includes(application.id) && (
                    <button
                      onClick={() => handleAcceptTenant(application.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" />
                      {isLandlord ? 'Accept Tenant' : 'Sign Lease'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Rentals Section */}
        <div className="bg-white rounded-3xl p-6 shadow-sm mt-8">
          <h2 className="text-2xl font-semibold mb-6">Active Rentals</h2>
          
          <div className="space-y-4">
            {activeRentals.map((rental) => (
              <div 
                key={rental.id}
                className="border border-gray-200 rounded-2xl p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold">{rental.property}</h3>
                    <p className="text-gray-600">{rental.landlordName || rental.name}</p>
                  </div>
                  <span className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                    <CheckCircle className="w-4 h-4" />
                    Ongoing
                  </span>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => {/* Add manage functionality here */}}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
                  >
                    Manage
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Past Applications Section */}
        <div className="bg-white rounded-3xl p-6 shadow-sm mt-8">
          <h2 className="text-2xl font-semibold mb-6">Past Applications</h2>
          
          <div className="space-y-4">
            {pastApplications.map((application) => (
              <div 
                key={application.id}
                className="border border-gray-200 rounded-2xl p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold">{application.name}</h3>
                    <p className="text-gray-600">{application.property}</p>
                  </div>
                  {application.status === "rejected" ? (
                    <span className="inline-flex items-center gap-2 px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
                      <XCircle className="w-4 h-4" />
                      Rejected
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                      <XCircle className="w-4 h-4" />
                      Expired
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-600 text-sm">Application Date</p>
                    <p className="font-semibold">{application.date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ApplicationModal
        isOpen={showApplicationModal}
        onClose={() => setShowApplicationModal(false)}
        application={applications[0]}
      />

      <LeaseModal
        isOpen={showLeaseModal}
        onClose={() => setShowLeaseModal(false)}
        tenantDetails={applications[0]}
      />

      <ContractModal
        isOpen={showContractModal}
        onClose={() => setShowContractModal(false)}
        propertyDetails={{
          title: applications?.[0]?.property || '',
          location: "567 Queen Street East, Toronto, ON",
          price: 1200
        }}
        onContractGenerated={handleContractGenerated}
        initialStep={currentStep}
        preUploadedDocs={true}
        source="dashboard"
      />

      <PdfPreviewModal
        isOpen={showPdfPreview}
        onClose={() => setShowPdfPreview(false)}
        onAccept={handleAcceptInModal}
      />

      <LeaseSigningModal
        isOpen={showLeaseSigningModal}
        onClose={() => setShowLeaseSigningModal(false)}
        propertyDetails={{
          title: applications?.[0]?.property || '',
          rent: applications?.[0]?.propertyDetails?.rent || '$0',
        }}
        onPaymentSuccess={() => handlePaymentSuccess(applications?.[0]?.id)}
      />
    </div>
  );
}

const PdfPreviewModal = ({ 
  isOpen, 
  onClose,
  onAccept 
}: { 
  isOpen: boolean; 
  onClose: () => void;
  onAccept: () => void;
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isAccepted, setIsAccepted] = useState(false);
  
  if (!isOpen) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = '/leases/AI-generated-lease.pdf';
    link.download = 'AI-generated-lease.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handleAccept = () => {
    setIsAccepted(true);
    onAccept();
  };

  if (isAccepted) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
        <div className="bg-white rounded-3xl p-8 max-w-xl w-full text-center">
          <button 
            onClick={onClose}
            className="absolute right-4 sm:right-6 top-4 sm:top-6 text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="py-16">
            <div className="relative mx-auto w-24 h-24 mb-8">
              <CheckCircle className="w-full h-full text-green-600" />
            </div>
            <h3 className="text-2xl font-semibold mb-4">Tenant Accepted!</h3>
            <p className="text-gray-600 mb-8">
              The lease agreement has been sent to the tenant for final signature and payment.
            </p>
            <button
              onClick={onClose}
              className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-600 focus:border-transparent"
            >
              Accept
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className={`bg-white rounded-3xl p-8 transition-all duration-300 ${
        isFullscreen 
          ? 'fixed inset-0 m-0 rounded-none max-w-none' 
          : 'max-w-2xl w-full my-auto relative min-h-fit max-h-[90vh]'
      } overflow-y-auto`}>
        <button 
          onClick={onClose}
          className="absolute right-4 sm:right-6 top-4 sm:top-6 text-gray-400 hover:text-gray-600"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex items-center mb-6">
          <div className="flex-1 flex items-center justify-center gap-2">
            <h2 className="text-2xl font-semibold">Lease Agreement Preview</h2>
            <button
              onClick={toggleFullscreen}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              {isFullscreen ? (
                <Minimize2 className="w-5 h-5 text-gray-600" />
              ) : (
                <Maximize2 className="w-5 h-5 text-gray-600" />
              )}
            </button>
          </div>
        </div>

        <div className={`w-full ${isFullscreen ? 'h-[85vh]' : 'h-[50vh]'} mb-6`}>
          <iframe
            src="/leases/AI-generated-lease.pdf"
            className="w-full h-full rounded-lg border border-gray-200"
            title="Lease Agreement Preview"
          />
        </div>

        <div className="max-w-md mx-auto space-y-4 pb-4">
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={handleDownload}
              className="flex items-center justify-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors min-w-[180px]"
            >
              <Download className="w-5 h-5" />
              Download
            </button>
            <button
              onClick={handleAccept}
              className="flex items-center justify-center gap-2 px-8 py-3 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors min-w-[180px]"
            >
              <UserCheck className="w-5 h-5" />
              Accept Tenant
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
