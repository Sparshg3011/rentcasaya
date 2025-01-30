'use client';

import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle, XCircle, FileText, User, X, Maximize2, Minimize2, Download, UserCheck, Bed, Bath } from 'lucide-react';
import ApplicationModal from '@/components/ApplicationModal';
import LeaseModal from '@/components/LeaseModal';
import ContractModal from '@/components/ContractModal';
import { clearNotification } from '@/lib/events';
import LeaseSigningModal from '@/components/LeaseSigningModal';
import useUserMode from '@/hooks/useUserMode';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import landlordApi, { Application as LandlordApplication, Property } from '@/lib/landlordApi';
import tenantApi, { TenantApplication } from '@/lib/tenantApi';

type Application = {
  id: string;
  name: string;
  property: string;
  propertyId: string;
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
  tenant?: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    backgroundCheckStatus: string;
    plaidVerified: boolean;
    identityVerified: boolean;
    bankAccountVerified: boolean;
    verifiedIncome: number;
  };
};

type Rental = {
  id: string;
  property: string;
  propertyId: string;
  tenantName: string;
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
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [contractGenerated, setContractGenerated] = useState(false);
  const [currentStep, setCurrentStep] = useState<'upload' | 'preview'>('upload');
  const [notificationCount, setNotificationCount] = useState(0);
  const [showLeaseSigningModal, setShowLeaseSigningModal] = useState(false);
  const [landlordProperties, setLandlordProperties] = useState<Property[]>([]);
  
  const [isLoadingApplications, setIsLoadingApplications] = useState(false);
  const [pendingApplications, setPendingApplications] = useState<Application[]>([]);
  const [acceptedApplications, setAcceptedApplications] = useState<Application[]>([]);
  const [pastApplications, setPastApplications] = useState<Application[]>([]);
  const [activeRentals, setActiveRentals] = useState<Rental[]>([]);
  
  const router = useRouter();

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (userMode === 'landlord') {
      fetchLandlordData();
      // Set up polling for real-time updates every 30 seconds
      const interval = setInterval(fetchLandlordData, 30000);
      return () => clearInterval(interval);
    } else if (userMode === 'tenant') {
      fetchTenantData();
      // Set up polling for tenant data
      const interval = setInterval(fetchTenantData, 30000);
      return () => clearInterval(interval);
    }
  }, [userMode]);

  const fetchLandlordData = async () => {
    try {
      setIsLoadingApplications(true);
      const propertiesResponse = await landlordApi.getLandlordProperties();
      const properties = propertiesResponse.data.properties;
      setLandlordProperties(properties);

      const pending: Application[] = [];
      const accepted: Application[] = [];
      const past: Application[] = [];
      const active: Rental[] = [];
      
      for (const property of properties) {
        try {
          // Fetch pending applications
          const pendingResponse = await landlordApi.getPropertyApplications(property.id, 'Pending');
          const pendingApps = pendingResponse.data.applications.map((app: LandlordApplication) => ({
            id: app.id,
            propertyId: property.id,
            name: `${app.tenant.firstName} ${app.tenant.lastName}`,
            property: property.address,
            date: new Date(app.createdAt).toLocaleDateString(),
            status: app.status.toLowerCase(),
            creditScore: app.tenant.backgroundCheckStatus === 'completed' ? 720 : undefined,
            backgroundCheck: app.tenant.backgroundCheckStatus,
            income: app.tenant.verifiedIncome ? `$${app.tenant.verifiedIncome.toLocaleString()}` : 'Not verified',
            occupation: 'Not provided',
            currentAddress: 'Not provided',
            tenant: {
              firstName: app.tenant.firstName,
              lastName: app.tenant.lastName,
              email: app.tenant.email,
              phone: app.tenant.phone,
              backgroundCheckStatus: app.tenant.backgroundCheckStatus,
              plaidVerified: app.tenant.plaidVerified,
              identityVerified: app.tenant.identityVerified,
              bankAccountVerified: app.tenant.bankAccountVerified,
              verifiedIncome: app.tenant.verifiedIncome
            }
          }));
          pending.push(...pendingApps);

          // Fetch accepted applications (waiting for lease signing)
          const acceptedResponse = await landlordApi.getPropertyApplications(property.id, 'Approved');
          const acceptedApps = acceptedResponse.data.applications.map((app: LandlordApplication) => ({
            id: app.id,
            propertyId: property.id,
            name: `${app.tenant.firstName} ${app.tenant.lastName}`,
            property: property.address,
            date: new Date(app.createdAt).toLocaleDateString(),
            status: 'accepted',
            creditScore: app.tenant.backgroundCheckStatus === 'completed' ? 720 : undefined,
            backgroundCheck: app.tenant.backgroundCheckStatus,
            income: app.tenant.verifiedIncome ? `$${app.tenant.verifiedIncome.toLocaleString()}` : 'Not verified',
            tenant: {
              firstName: app.tenant.firstName,
              lastName: app.tenant.lastName,
              email: app.tenant.email,
              phone: app.tenant.phone,
              backgroundCheckStatus: app.tenant.backgroundCheckStatus,
              plaidVerified: app.tenant.plaidVerified,
              identityVerified: app.tenant.identityVerified,
              bankAccountVerified: app.tenant.bankAccountVerified,
              verifiedIncome: app.tenant.verifiedIncome
            }
          }));
          accepted.push(...acceptedApps);

          // Fetch rejected applications
          const rejectedResponse = await landlordApi.getPropertyApplications(property.id, 'Rejected');
          const rejectedApps = rejectedResponse.data.applications.map((app: LandlordApplication) => ({
            id: app.id,
            propertyId: property.id,
            name: `${app.tenant.firstName} ${app.tenant.lastName}`,
            property: property.address,
            date: new Date(app.createdAt).toLocaleDateString(),
            status: 'rejected',
            creditScore: app.tenant.backgroundCheckStatus === 'completed' ? 720 : undefined,
            backgroundCheck: app.tenant.backgroundCheckStatus,
            income: app.tenant.verifiedIncome ? `$${app.tenant.verifiedIncome.toLocaleString()}` : 'Not verified',
            tenant: {
              firstName: app.tenant.firstName,
              lastName: app.tenant.lastName,
              email: app.tenant.email,
              phone: app.tenant.phone,
              backgroundCheckStatus: app.tenant.backgroundCheckStatus,
              plaidVerified: app.tenant.plaidVerified,
              identityVerified: app.tenant.identityVerified,
              bankAccountVerified: app.tenant.bankAccountVerified,
              verifiedIncome: app.tenant.verifiedIncome
            }
          }));
          past.push(...rejectedApps);

        } catch (error) {
          console.error(`Error fetching applications for property ${property.id}:`, error);
        }
      }

      setPendingApplications(pending);
      setAcceptedApplications(accepted);
      setPastApplications(past);
      setActiveRentals(active);
      
      // Update notification count based on new applications
      setNotificationCount(pending.length);

    } catch (error) {
      console.error('Error fetching landlord data:', error);
    } finally {
      setIsLoadingApplications(false);
    }
  };

  const fetchTenantData = async () => {
    try {
      setIsLoadingApplications(true);
      
      // Fetch all applications at once
      const response = await tenantApi.getApplications();
      const allApplications = response.data.applications;

      // Filter applications by status
      const pendingApps = allApplications
        .filter(app => app.status === 'Pending')
        .map((app: TenantApplication) => ({
          id: app.id,
          propertyId: app.propertyId,
          name: app.property.address,
          property: app.property.address,
          date: new Date(app.createdAt).toLocaleDateString(),
          status: app.status.toLowerCase(),
          landlordName: `${app.property.landlord.firstName} ${app.property.landlord.lastName}`,
          landlordRating: app.property.landlord.rating || 4.5,
          responseTime: app.property.landlord.responseTime || 'Usually responds within 24h',
          propertyDetails: {
            rent: `$${app.property.price}/month`,
            moveInDate: 'Flexible',
            leaseLength: '12 months'
          },
          tenant: undefined
        }));

      const acceptedApps = allApplications
        .filter(app => app.status === 'Approved')
        .map((app: TenantApplication) => ({
          id: app.id,
          propertyId: app.propertyId,
          name: app.property.address,
          property: app.property.address,
          date: new Date(app.createdAt).toLocaleDateString(),
          status: 'accepted',
          landlordName: `${app.property.landlord.firstName} ${app.property.landlord.lastName}`,
          landlordRating: app.property.landlord.rating || 4.5,
          propertyDetails: {
            rent: `$${app.property.price}/month`,
            moveInDate: 'Flexible',
            leaseLength: '12 months'
          },
          tenant: undefined
        }));

      const rejectedApps = allApplications
        .filter(app => app.status === 'Rejected')
        .map((app: TenantApplication) => ({
          id: app.id,
          propertyId: app.propertyId,
          name: app.property.address,
          property: app.property.address,
          date: new Date(app.createdAt).toLocaleDateString(),
          status: 'rejected',
          landlordName: `${app.property.landlord.firstName} ${app.property.landlord.lastName}`,
          tenant: undefined
        }));

      setPendingApplications(pendingApps);
      setAcceptedApplications(acceptedApps);
      setPastApplications(rejectedApps);

    } catch (error) {
      console.error('Error fetching tenant data:', error);
    } finally {
      setIsLoadingApplications(false);
    }
  };

  const handleAcceptTenant = async (applicationId: string, propertyId: string) => {
    try {
      await landlordApi.updateApplicationStatus(propertyId, applicationId, 'Approved');
      setShowContractModal(true);
      setNotificationCount(prev => Math.max(0, prev - 1));
      clearNotification();
      // Refresh applications after approval
      fetchLandlordData();
    } catch (error) {
      console.error('Error accepting tenant:', error);
    }
  };

  const handleRejectTenant = async (applicationId: string, propertyId: string) => {
    try {
      await landlordApi.updateApplicationStatus(propertyId, applicationId, 'Rejected');
      setNotificationCount(prev => Math.max(0, prev - 1));
      // Refresh applications after rejection
      fetchLandlordData();
    } catch (error) {
      console.error('Error rejecting tenant:', error);
    }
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
    if (selectedApplication) {
      setAcceptedApplications(prev => [...prev, selectedApplication]);
    }
  };

  const handleReviewDetails = () => {
    setShowApplicationModal(true);
    setNotificationCount(0);
    clearNotification();
  };

  const handlePaymentSuccess = (applicationId: string) => {
    const application = pendingApplications.find(app => app.id === applicationId);
    if (!application) return;

    const newRental = {
      id: Date.now().toString(),
      property: application.property,
      propertyId: application.propertyId,
      tenantName: application.name,
      date: new Date().toISOString().split('T')[0],
      status: "active",
      rentDue: "1st of each month",
      nextPayment: "$1,800",
      leaseEnd: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0]
    };

    setActiveRentals(prev => [...prev, newRental]);
    setPendingApplications(prev => prev.filter(app => app.id !== applicationId));
  };

  const handleRevokeApplication = async (applicationId: string) => {
    try {
      await tenantApi.revokeApplication(applicationId);
      // Refresh applications after revocation
      fetchTenantData();
    } catch (error) {
      console.error('Error revoking application:', error);
    }
  };

  if (isLoading || isLoadingApplications) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>;
  }

  const renderApplicationCard = (application: Application, section: 'pending' | 'accepted' | 'past') => {
    if (userMode === 'tenant') {
      return (
        <div 
          key={application.id}
          className="border border-gray-200 rounded-2xl p-6 hover:border-blue-600 transition-colors"
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-semibold">{application.name}</h3>
              <p className="text-gray-600">Landlord: {application.landlordName}</p>
            </div>
            {section === 'pending' && (
              <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
                Under Review
              </span>
            )}
            {section === 'accepted' && (
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                <CheckCircle className="w-4 h-4" />
                Ready for Lease
              </span>
            )}
            {section === 'past' && (
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
                <XCircle className="w-4 h-4" />
                Not Selected
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {section !== 'past' && (
              <>
                <div>
                  <p className="text-gray-600 text-sm">Monthly Rent</p>
                  <p className="font-semibold">{application.propertyDetails?.rent}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Move-in Date</p>
                  <p className="font-semibold">{application.propertyDetails?.moveInDate}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Lease Length</p>
                  <p className="font-semibold">{application.propertyDetails?.leaseLength}</p>
                </div>
              </>
            )}
            <div>
              <p className="text-gray-600 text-sm">Application Date</p>
              <p className="font-semibold">{application.date}</p>
            </div>
          </div>

          <div className="flex gap-4">
            {section === 'pending' && (
              <button
                onClick={() => handleRevokeApplication(application.id)}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
              >
                <XCircle className="w-4 h-4" />
                Revoke Application
              </button>
            )}
            {section === 'accepted' && (
              <div className="flex gap-4">
                <button
                  onClick={() => handleRevokeApplication(application.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  Revoke Application
                </button>
                <button
                  onClick={() => setShowLeaseSigningModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  Sign Lease
                </button>
              </div>
            )}
          </div>
        </div>
      );
    }

    // Return existing landlord card rendering
    return (
      <div 
        key={application.id}
        className="border border-gray-200 rounded-2xl p-6 hover:border-blue-600 transition-colors"
      >
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-semibold">{application.name}</h3>
            <p className="text-gray-600">{application.property}</p>
          </div>
          <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
            Pending Review
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div>
            <p className="text-gray-600 text-sm">Credit Score</p>
            <p className="font-semibold">{application.creditScore || 'Not available'}</p>
          </div>
          <div>
            <p className="text-gray-600 text-sm">Background Check</p>
            <p className="font-semibold text-green-600">{application.backgroundCheck}</p>
          </div>
          <div>
            <p className="text-gray-600 text-sm">Annual Income</p>
            <p className="font-semibold">{application.income}</p>
          </div>
          <div>
            <p className="text-gray-600 text-sm">Application Date</p>
            <p className="font-semibold">{application.date}</p>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => {
              setSelectedApplication(application);
              setShowApplicationModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-full hover:border-blue-600 hover:text-blue-600 transition-colors"
          >
            <FileText className="w-4 h-4" />
            Review Details
          </button>
          <button
            onClick={() => handleAcceptTenant(application.id, application.propertyId)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
          >
            <CheckCircle className="w-4 h-4" />
            Accept
          </button>
          <button
            onClick={() => handleRejectTenant(application.id, application.propertyId)}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
          >
            <XCircle className="w-4 h-4" />
            Reject
          </button>
        </div>
      </div>
    );
  };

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

        {/* Pending Applications Section */}
        <div className="bg-white rounded-3xl p-6 shadow-sm">
          <h2 className="text-2xl font-semibold mb-6">
            {userMode === 'tenant' ? 'My Applications' : 'Pending Applications'}
            {pendingApplications.length > 0 && (
              <span className="ml-2 text-sm bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                {pendingApplications.length} {userMode === 'tenant' ? 'in review' : 'pending'}
              </span>
            )}
          </h2>
          
          <div className="space-y-4">
            {pendingApplications.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                {userMode === 'tenant' 
                  ? 'No active applications at the moment.' 
                  : 'No pending applications at the moment.'}
              </p>
            ) : (
              pendingApplications.map(application => renderApplicationCard(application, 'pending'))
            )}
          </div>
        </div>

        {/* Accepted Applications Section */}
        <div className="bg-white rounded-3xl p-6 shadow-sm mt-8">
          <h2 className="text-2xl font-semibold mb-6">
            Accepted Applications
            {acceptedApplications.length > 0 && (
              <span className="ml-2 text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                {acceptedApplications.length} accepted
              </span>
            )}
          </h2>
          
          <div className="space-y-4">
            {acceptedApplications.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No accepted applications waiting for lease signing.</p>
            ) : (
              acceptedApplications.map((application) => (
                <div 
                  key={application.id}
                  className="border border-gray-200 rounded-2xl p-6"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-semibold">{application.name}</h3>
                      <p className="text-gray-600">{application.property}</p>
                    </div>
                    <span className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      <CheckCircle className="w-4 h-4" />
                      Waiting for Lease
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div>
                      <p className="text-gray-600 text-sm">Credit Score</p>
                      <p className="font-semibold">{application.creditScore || 'Not available'}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Background Check</p>
                      <p className="font-semibold text-green-600">{application.backgroundCheck}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Annual Income</p>
                      <p className="font-semibold">{application.income}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Accepted Date</p>
                      <p className="font-semibold">{application.date}</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button
                      onClick={() => {
                        setSelectedApplication(application);
                        setShowApplicationModal(true);
                      }}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-full hover:border-blue-600 hover:text-blue-600 transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                      View Details
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Past Applications Section */}
        <div className="bg-white rounded-3xl p-6 shadow-sm mt-8">
          <h2 className="text-2xl font-semibold mb-6">
            Past Applications
            {pastApplications.length > 0 && (
              <span className="ml-2 text-sm bg-gray-100 text-gray-800 px-2 py-1 rounded-full">
                {pastApplications.length} total
              </span>
            )}
          </h2>
          
          <div className="space-y-4">
            {pastApplications.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No past applications to show.</p>
            ) : (
              pastApplications.map((application) => (
                <div 
                  key={application.id}
                  className="border border-gray-200 rounded-2xl p-6"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-semibold">{application.name}</h3>
                      <p className="text-gray-600">{application.property}</p>
                    </div>
                    <span className="inline-flex items-center gap-2 px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
                      <XCircle className="w-4 h-4" />
                      Rejected
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-gray-600 text-sm">Application Date</p>
                      <p className="font-semibold">{application.date}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Credit Score</p>
                      <p className="font-semibold">{application.creditScore || 'Not available'}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Income</p>
                      <p className="font-semibold">{application.income}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* My Properties Section */}
        {userMode === 'landlord' && (
          <div className="bg-white rounded-3xl p-6 shadow-sm mt-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">
                My Properties
                {landlordProperties.length > 0 && (
                  <span className="ml-2 text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                    {landlordProperties.length} total
                  </span>
                )}
              </h2>
              <button
                onClick={() => router.push('/properties/upload')}
                className="px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
              >
                Upload Property
              </button>
            </div>
            
            {landlordProperties.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">You haven't uploaded any properties yet.</p>
                <button
                  onClick={() => router.push('/properties/upload')}
                  className="px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
                >
                  Upload Your First Property
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {landlordProperties.map((property) => (
                  <div 
                    key={property.id}
                    className="border border-gray-200 rounded-2xl overflow-hidden hover:border-blue-600 transition-colors"
                  >
                    <div className="relative aspect-[16/9] bg-gray-100">
                      {property.photos && property.photos.length > 0 ? (
                        <img
                          src={property.photos[0]}
                          alt={property.address}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          No photos
                        </div>
                      )}
                      <div className="absolute top-2 right-2">
                        <span className={`px-3 py-1 rounded-full text-sm ${
                          property.isLeased 
                            ? 'bg-gray-100 text-gray-800' 
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {property.isLeased ? 'Leased' : 'Available'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{property.address}</h3>
                      
                      <div className="flex items-center gap-4 text-gray-600 mb-3">
                        <div className="flex items-center gap-1">
                          <Bed className="w-4 h-4" />
                          <span>{property.bedrooms} bed{property.bedrooms > 1 ? 's' : ''}</span>
                        </div>
                        {property.bathrooms && (
                          <div className="flex items-center gap-1">
                            <Bath className="w-4 h-4" />
                            <span>{property.bathrooms.toFixed(1)} bath{property.bathrooms > 1 ? 's' : ''}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <p className="text-xl font-bold text-blue-600">
                          ${property.price.toLocaleString()}/mo
                        </p>
                        <Link
                          href={`/properties/${property.id}`}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Active Rentals Section */}
        <div className="bg-white rounded-3xl p-6 shadow-sm mt-8">
          <h2 className="text-2xl font-semibold mb-6">
            Active Rentals
            {activeRentals.length > 0 && (
              <span className="ml-2 text-sm bg-green-100 text-green-800 px-2 py-1 rounded-full">
                {activeRentals.length} active
              </span>
            )}
          </h2>
          
          <div className="space-y-4">
            <p className="text-gray-500 text-center py-8">Active rentals section will be implemented soon.</p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ApplicationModal
        isOpen={showApplicationModal}
        onClose={() => setShowApplicationModal(false)}
        application={selectedApplication}
      />

      <LeaseModal
        isOpen={showLeaseModal}
        onClose={() => setShowLeaseModal(false)}
        tenantDetails={selectedApplication}
      />

      <ContractModal
        isOpen={showContractModal}
        onClose={() => setShowContractModal(false)}
        propertyDetails={{
          title: selectedApplication?.property || '',
          location: selectedApplication?.property || '',
          price: parseInt(selectedApplication?.income?.replace(/[^0-9]/g, '') || '0')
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
          title: selectedApplication?.property || '',
          rent: selectedApplication?.propertyDetails?.rent || '$0',
        }}
        onPaymentSuccess={() => {
          if (selectedApplication) {
            handlePaymentSuccess(selectedApplication.id);
          }
        }}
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
