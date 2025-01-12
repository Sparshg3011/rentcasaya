'use client';

import { useEffect, useState, useRef } from 'react';
import { User, X, Camera, Briefcase, Phone, Mail, MapPin, Calendar, DollarSign, FileText, Link as LinkIcon } from 'lucide-react';
import apiService from '@/lib/api';
import type { LandlordProfile } from '@/lib/api';
import useUserMode from '@/hooks/useUserMode';
import Link from 'next/link';
import EditTenantProfileModal from '@/components/EditTenantProfileModal';
import EditLandlordProfileModal from '@/components/EditLandlordProfileModal';

interface TenantProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  occupation: string | null;
  income: number | null;
  preferredMoveInDate: string | null;
  bio: string | null;
  profileImage: string | null;
  socialLinks: {
    linkedin: string | null;
    facebook: string | null;
    instagram: string | null;
    website?: string | null;
  };
  currentAddress: string | null;
  dateOfBirth: string | null;
  ssn: string | null;
  backgroundCheckStatus: string;
  creditScore: number | null;
  lastCreditCheck: string | null;
  verifications: {
    identity: boolean;
    income: boolean;
    bankAccount: boolean;
  };
}

export default function ProfilePage() {
  const [landlordProfile, setLandlordProfile] = useState<LandlordProfile | null>(null);
  const [tenantProfile, setTenantProfile] = useState<TenantProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const { userMode, isLoading } = useUserMode();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (userMode) {
      fetchProfile();
    }
  }, [userMode]);

  const fetchProfile = async () => {
    try {
      if (userMode === 'landlord') {
        const { data: landlordData } = await apiService.profiles.getLandlordProfile();
        setLandlordProfile(landlordData);
      } else {
        const { data: tenantData } = await apiService.profiles.getTenantProfile();
        setTenantProfile(tenantData);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const formData = new FormData();
      formData.append('image', file);

      const { data: imageData } = await apiService.profiles.uploadProfileImage(formData);
      
      if (userMode === 'landlord') {
        await apiService.profiles.updateLandlordProfile({ profileImage: imageData.url });
      } else {
        await apiService.profiles.updateTenantProfile({ profileImage: imageData.url });
      }
      
      await fetchProfile();
    } catch (error) {
      console.error('Error uploading image:', error);
    } finally {
      setUploadingImage(false);
    }
  };

  if (isLoading || loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>;
  }

  const profile = userMode === 'landlord' ? landlordProfile : tenantProfile;

  const renderSocialLinks = () => {
    if (!profile?.socialLinks) {
      return null;
    }

    return (
      <div className="lg:col-span-3">
        <h3 className="text-lg font-semibold mb-4">Social Links</h3>
        <div className="flex flex-wrap gap-4">
          {profile.socialLinks?.linkedin && (
            <a
              href={profile.socialLinks.linkedin}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50"
              target="_blank"
              rel="noopener noreferrer"
            >
              <LinkIcon className="w-4 h-4" />
              LinkedIn
            </a>
          )}
          {profile.socialLinks?.facebook && (
            <a
              href={profile.socialLinks.facebook}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50"
              target="_blank"
              rel="noopener noreferrer"
            >
              <LinkIcon className="w-4 h-4" />
              Facebook
            </a>
          )}
          {profile.socialLinks?.instagram && (
            <a
              href={profile.socialLinks.instagram}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50"
              target="_blank"
              rel="noopener noreferrer"
            >
              <LinkIcon className="w-4 h-4" />
              Instagram
            </a>
          )}
          {userMode === 'landlord' && profile.socialLinks?.website && (
            <a
              href={profile.socialLinks.website}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50"
              target="_blank"
              rel="noopener noreferrer"
            >
              <LinkIcon className="w-4 h-4" />
              Website
            </a>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-semibold">My Profile</h1>
          <button
            onClick={() => setShowEditModal(true)}
            className="px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
          >
            Edit Profile
          </button>
        </div>

        {/* Profile Content */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {/* Profile Header with Image */}
          <div className="relative h-48 bg-gradient-to-r from-blue-500 to-blue-600">
            <div className="absolute -bottom-16 left-8">
              <div className="relative">
                <div className="w-32 h-32 rounded-full bg-white p-2">
                  <div className="w-full h-full rounded-full bg-gray-200 overflow-hidden relative">
                    {profile?.profileImage ? (
                      <img
                        src={profile.profileImage}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-full h-full p-4 text-gray-400" />
                    )}
                  </div>
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-2 bg-blue-600 rounded-full text-white hover:bg-blue-700 transition-colors"
                  disabled={uploadingImage}
                >
                  <Camera className="w-5 h-5" />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                />
              </div>
            </div>
          </div>

          {/* Profile Info */}
          <div className="pt-20 px-8 pb-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Basic Info */}
              <div className="lg:col-span-2">
                <h2 className="text-2xl font-semibold mb-6">
                  {profile?.firstName} {profile?.lastName}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium">{profile?.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Phone</p>
                      <p className="font-medium">{profile?.phone || 'Not provided'}</p>
                    </div>
                  </div>
                  {userMode === 'tenant' && (
                    <>
                      <div className="flex items-center gap-3">
                        <Briefcase className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Occupation</p>
                          <p className="font-medium">{tenantProfile?.occupation || 'Not provided'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <DollarSign className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Annual Income</p>
                          <p className="font-medium">
                            {tenantProfile?.income ? `$${tenantProfile.income.toLocaleString()}` : 'Not provided'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Current Address</p>
                          <p className="font-medium">{tenantProfile?.currentAddress || 'Not provided'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Calendar className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Preferred Move-in Date</p>
                          <p className="font-medium">
                            {tenantProfile?.preferredMoveInDate ? 
                              new Date(tenantProfile.preferredMoveInDate).toLocaleDateString() : 
                              'Not provided'}
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Additional Info */}
              <div>
                <h3 className="text-lg font-semibold mb-4">
                  {userMode === 'tenant' ? 'Verification Status' : 'Business Information'}
                </h3>
                <div className="space-y-4">
                  {userMode === 'tenant' ? (
                    <>
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Background Check</p>
                          <p className="font-medium">{tenantProfile?.backgroundCheckStatus}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Credit Score</p>
                          <p className="font-medium">{tenantProfile?.creditScore || 'Not available'}</p>
                        </div>
                      </div>
                      {/* Verifications */}
                      <div className="mt-6">
                        <h4 className="text-sm font-medium text-gray-500 mb-3">Verifications</h4>
                        <div className="space-y-2">
                          <div className={`px-3 py-2 rounded-lg ${tenantProfile?.verifications?.identity ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-500'}`}>
                            Identity {tenantProfile?.verifications?.identity ? 'Verified' : 'Not Verified'}
                          </div>
                          <div className={`px-3 py-2 rounded-lg ${tenantProfile?.verifications?.income ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-500'}`}>
                            Income {tenantProfile?.verifications?.income ? 'Verified' : 'Not Verified'}
                          </div>
                          <div className={`px-3 py-2 rounded-lg ${tenantProfile?.verifications?.bankAccount ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-500'}`}>
                            Bank Account {tenantProfile?.verifications?.bankAccount ? 'Verified' : 'Not Verified'}
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <Briefcase className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Company Name</p>
                          <p className="font-medium">{landlordProfile?.businessInfo?.companyName || 'Not provided'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Business Address</p>
                          <p className="font-medium">{landlordProfile?.businessInfo?.businessAddress || 'Not provided'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Bio</p>
                          <p className="font-medium">{landlordProfile?.profile?.bio || 'Not provided'}</p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Social Links */}
              {renderSocialLinks()}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold">Edit Profile</h2>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              {userMode === 'tenant' ? (
                <EditTenantProfileModal
                  profile={tenantProfile!}
                  onClose={() => setShowEditModal(false)}
                  onSave={async (data) => {
                    try {
                      await apiService.profiles.updateTenantProfile(data);
                      await fetchProfile();
                      setShowEditModal(false);
                    } catch (error) {
                      console.error('Error updating tenant profile:', error);
                    }
                  }}
                />
              ) : (
                <EditLandlordProfileModal
                  profile={landlordProfile!}
                  onClose={() => setShowEditModal(false)}
                  onSave={async (data) => {
                    try {
                      await apiService.profiles.updateLandlordProfile(data);
                      await fetchProfile();
                      setShowEditModal(false);
                    } catch (error) {
                      console.error('Error updating landlord profile:', error);
                    }
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 