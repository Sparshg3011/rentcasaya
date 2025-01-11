'use client';

import { useEffect, useState, useRef } from 'react';
import { User, X } from 'lucide-react';
import apiService from '@/lib/api';
import type { LandlordProfile } from '@/lib/api';
import useUserMode from '@/hooks/useUserMode';
import Link from 'next/link';

export default function ProfilePage() {
  const [profile, setProfile] = useState<LandlordProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSensitiveInfo, setShowSensitiveInfo] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const { userMode, isLoading } = useUserMode();

  // Add file input ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await apiService.landlord.getProfile();
      console.log('Raw API Response:', response); // Debug log
      
      // Extract the actual profile data from the response
      const profileData = response;
      console.log('Profile Data:', profileData); // Debug log
      console.log('Bank Info:', profileData.bankInfo); // Debug bank info
      console.log('E-Transfer Details:', {
        email: profileData.bankInfo?.eTransferEmail,
        phone: profileData.bankInfo?.eTransferPhone,
        method: profileData.bankInfo?.preferredPaymentMethod
      }); // Debug e-transfer values
      
      setProfile(profileData);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (updatedData: Partial<LandlordProfile>) => {
    try {
      console.log('Updating profile with data:', updatedData); // Debug log

      // Prepare the profile update data
      const profileData = {
        firstName: updatedData.firstName,
        lastName: updatedData.lastName,
        phone: updatedData.phone || null,
        // Bank Info
        bankName: updatedData.bankInfo?.bankName || null,
        accountNumber: updatedData.bankInfo?.accountNumber || null,
        routingNumber: updatedData.bankInfo?.routingNumber || null,
        accountName: updatedData.bankInfo?.accountName || null,
        eTransferEmail: updatedData.bankInfo?.eTransferEmail || null,
        eTransferPhone: updatedData.bankInfo?.eTransferPhone || null,
        preferredPaymentMethod: null,
        // Social Links
        linkedinUrl: updatedData.socialLinks?.linkedin || null,
        facebookUrl: updatedData.socialLinks?.facebook || null,
        instagramUrl: updatedData.socialLinks?.instagram || null,
        websiteUrl: updatedData.socialLinks?.website || null,
        // Business Info
        companyName: updatedData.businessInfo?.companyName || null,
        businessAddress: updatedData.businessInfo?.businessAddress || null,
        taxId: updatedData.businessInfo?.taxId || null,
        // Profile Info
        bio: updatedData.profile?.bio || null,
        yearsOfExperience: updatedData.profile?.yearsOfExperience || null,
      };

      console.log('Updating profile with:', profileData); // Debug log
      await apiService.landlord.updateProfile(profileData);
      await fetchProfile(); // Refresh the profile data
      setShowEditModal(false);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const formData = new FormData();
      formData.append('image', file);

      await apiService.landlord.uploadProfileImage(formData);
      await fetchProfile(); // Refresh profile to get new image
    } catch (error) {
      console.error('Error uploading image:', error);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = async () => {
    try {
      setUploadingImage(true);
      await apiService.landlord.deleteProfileImage();
      await fetchProfile(); // Refresh profile to remove image
    } catch (error) {
      console.error('Error removing image:', error);
    } finally {
      setUploadingImage(false);
    }
  };

  if (loading || isLoading) {
    return <ProfileSkeleton />;
  }

  if (!profile) {
    return <div>Error loading profile</div>;
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-start gap-6">
          <div className="relative group">
            <div className="relative w-24 h-24 rounded-full overflow-hidden bg-gray-200">
              {uploadingImage ? (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : profile.profileImage ? (
                <img 
                  src={profile.profileImage} 
                  alt={`${profile.firstName} ${profile.lastName}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-blue-100 text-blue-600 text-2xl font-semibold">
                  {profile.firstName[0]}{profile.lastName[0]}
                </div>
              )}
            </div>
            
            {/* Image Upload Controls */}
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-1 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
                title="Upload image"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
              </button>
              {profile.profileImage && (
                <button
                  onClick={handleRemoveImage}
                  className="p-1 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                  title="Remove image"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                  </svg>
                </button>
              )}
            </div>
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">
              {profile.firstName} {profile.lastName}
            </h1>
            <p className="text-gray-600">{profile.email}</p>
            {profile.phone && (
              <p className="text-gray-600">{profile.phone}</p>
            )}
            <div className="mt-4 flex gap-4">
              <button 
                onClick={() => setShowEditModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Edit Profile
              </button>
              {!profile.verified && (
                <button className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
                  Verify Account
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Business Information */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Business Information</h2>
        <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <dt className="font-medium text-gray-600">Company Name</dt>
            <dd>{profile.businessInfo.companyName || 'Not provided'}</dd>
          </div>
          <div>
            <dt className="font-medium text-gray-600">Business Address</dt>
            <dd>{profile.businessInfo.businessAddress || 'Not provided'}</dd>
          </div>
          <div>
            <dt className="font-medium text-gray-600">Tax ID</dt>
            <dd>{profile.businessInfo.taxId || 'Not provided'}</dd>
          </div>
        </dl>
      </div>

      {/* Bank Information */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Payment Information</h2>
          <div className="flex items-center gap-2">
            {(profile.bankInfo?.accountNumber || profile.bankInfo?.routingNumber) && (
              <button 
                onClick={() => setShowSensitiveInfo(!showSensitiveInfo)}
                className="text-sm text-gray-600 hover:text-gray-700 flex items-center gap-1"
              >
                {showSensitiveInfo ? (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                    Hide
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Show
                  </>
                )}
              </button>
            )}
            <button 
              onClick={() => setShowEditModal(true)}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              Edit Payment Info
            </button>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex gap-4">
            <div className={`flex-1 p-4 rounded-lg border-2 ${
              (profile.bankInfo?.bankName && profile.bankInfo?.accountNumber && profile.bankInfo?.routingNumber)
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-200'
            }`}>
              <div className="flex items-center gap-2 mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                </svg>
                <h3 className="font-medium">Direct Deposit</h3>
              </div>
              <p className="text-sm text-gray-600">
                {(profile.bankInfo?.bankName && profile.bankInfo?.accountNumber && profile.bankInfo?.routingNumber)
                  ? 'Configured' 
                  : 'Not configured'}
              </p>
            </div>
            <div className={`flex-1 p-4 rounded-lg border-2 ${
              (profile.bankInfo?.eTransferEmail || profile.bankInfo?.eTransferPhone)
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-200'
            }`}>
              <div className="flex items-center gap-2 mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3" />
                </svg>
                <h3 className="font-medium">Interac e-Transfer</h3>
              </div>
              <p className="text-sm text-gray-600">
                {(profile.bankInfo?.eTransferEmail || profile.bankInfo?.eTransferPhone)
                  ? 'Configured' 
                  : 'Not configured'}
              </p>
            </div>
          </div>
        </div>
        
        {(profile.bankInfo?.bankName || profile.bankInfo?.accountNumber || profile.bankInfo?.routingNumber || 
          profile.bankInfo?.eTransferEmail || profile.bankInfo?.eTransferPhone) ? (
          <>
            <div className="mb-4">
              <p className="font-medium text-gray-600">Active Payment Details</p>
            </div>
            
            {(profile.bankInfo?.bankName || profile.bankInfo?.accountNumber || profile.bankInfo?.routingNumber) && (
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {profile.bankInfo?.bankName && (
                  <div>
                    <dt className="font-medium text-gray-600">Bank Name</dt>
                    <dd>{profile.bankInfo.bankName}</dd>
                  </div>
                )}
                {profile.bankInfo?.accountName && (
                  <div>
                    <dt className="font-medium text-gray-600">Account Name</dt>
                    <dd>{profile.bankInfo.accountName}</dd>
                  </div>
                )}
                {profile.bankInfo?.accountNumber && (
                  <div>
                    <dt className="font-medium text-gray-600">Account Number</dt>
                    <dd>{showSensitiveInfo ? profile.bankInfo.accountNumber : 
                      '•'.repeat(Math.max(0, profile.bankInfo.accountNumber.length - 4)) + 
                      profile.bankInfo.accountNumber.slice(-4)}</dd>
                  </div>
                )}
                {profile.bankInfo?.routingNumber && (
                  <div>
                    <dt className="font-medium text-gray-600">Routing Number</dt>
                    <dd>{showSensitiveInfo ? profile.bankInfo.routingNumber :
                      '•'.repeat(Math.max(0, profile.bankInfo.routingNumber.length - 4)) + 
                      profile.bankInfo.routingNumber.slice(-4)}</dd>
                  </div>
                )}
              </dl>
            )}

            {(profile.bankInfo?.eTransferEmail || profile.bankInfo?.eTransferPhone) && (
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {profile.bankInfo?.eTransferEmail && (
                  <div>
                    <dt className="font-medium text-gray-600">E-Transfer Email</dt>
                    <dd>{profile.bankInfo.eTransferEmail}</dd>
                  </div>
                )}
                {profile.bankInfo?.eTransferPhone && (
                  <div>
                    <dt className="font-medium text-gray-600">E-Transfer Phone</dt>
                    <dd>{profile.bankInfo.eTransferPhone}</dd>
                  </div>
                )}
              </dl>
            )}
          </>
        ) : (
          <div className="text-center py-6">
            <p className="text-gray-500 mb-4">No payment method configured</p>
            <button
              onClick={() => setShowEditModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Configure Payment Method
            </button>
          </div>
        )}
      </div>

      {/* Social Links */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Social Links</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(profile.socialLinks).map(([platform, link]) => (
            <div key={platform} className="flex items-center gap-2">
              <User className="w-5 h-5" />
              {link ? (
                <Link href={link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                  {platform}
                </Link>
              ) : (
                <span className="text-gray-500">Not linked</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Properties */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">My Properties</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {profile.properties.map((property) => (
            <div key={property.id} className="border rounded-lg overflow-hidden">
              <div className="aspect-video relative">
                {property.photos && property.photos[0] ? (
                  <img
                    src={property.photos[0]}
                    alt={property.address}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                    <User className="h-8 w-8 text-gray-400" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-medium">{property.address}</h3>
                <p className="text-gray-600">
                  ${property.price} • {property.bedrooms} bed • {property.bathrooms} bath
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <EditProfileModal
          profile={profile}
          onClose={() => setShowEditModal(false)}
          onSave={handleUpdateProfile}
        />
      )}
    </div>
  );
}

interface EditProfileModalProps {
  profile: LandlordProfile;
  onClose: () => void;
  onSave: (data: Partial<LandlordProfile>) => void;
}

function EditProfileModal({ profile, onClose, onSave }: EditProfileModalProps) {
  const [formData, setFormData] = useState({
    firstName: profile.firstName,
    lastName: profile.lastName,
    phone: profile.phone || '',
    businessInfo: {
      companyName: profile.businessInfo.companyName || '',
      businessAddress: profile.businessInfo.businessAddress || '',
      taxId: profile.businessInfo.taxId || '',
    },
    bankInfo: {
      preferredPaymentMethod: profile.bankInfo.preferredPaymentMethod || '',
      bankName: profile.bankInfo.bankName || '',
      accountName: profile.bankInfo.accountName || '',
      accountNumber: profile.bankInfo.accountNumber || '',
      routingNumber: profile.bankInfo.routingNumber || '',
      eTransferEmail: profile.bankInfo.eTransferEmail || '',
      eTransferPhone: profile.bankInfo.eTransferPhone || '',
    },
    socialLinks: {
      linkedin: profile.socialLinks.linkedin || '',
      facebook: profile.socialLinks.facebook || '',
      instagram: profile.socialLinks.instagram || '',
      website: profile.socialLinks.website || '',
    },
    profile: {
      bio: profile.profile.bio || '',
      yearsOfExperience: profile.profile.yearsOfExperience || 0,
    }
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateBankInfo = () => {
    const newErrors: Record<string, string> = {};
    const hasDirectDeposit = formData.bankInfo.bankName?.trim() || 
                            formData.bankInfo.accountNumber?.trim() || 
                            formData.bankInfo.routingNumber?.trim();
    const hasETransfer = formData.bankInfo.eTransferEmail?.trim() || 
                        formData.bankInfo.eTransferPhone?.trim();

    // Validate Direct Deposit if any direct deposit field is filled
    if (hasDirectDeposit) {
      if (!formData.bankInfo.bankName?.trim()) {
        newErrors['bankInfo.bankName'] = 'Bank name is required for Direct Deposit';
      }
      if (!formData.bankInfo.accountNumber?.trim()) {
        newErrors['bankInfo.accountNumber'] = 'Account number is required for Direct Deposit';
      }
      if (!formData.bankInfo.routingNumber?.trim()) {
        newErrors['bankInfo.routingNumber'] = 'Routing number is required for Direct Deposit';
      }
    }

    // Validate E-Transfer if any e-transfer field is filled
    if (hasETransfer && !formData.bankInfo.eTransferEmail?.trim() && !formData.bankInfo.eTransferPhone?.trim()) {
      newErrors['bankInfo.eTransferEmail'] = 'Either email or phone is required for E-Transfer';
      newErrors['bankInfo.eTransferPhone'] = 'Either email or phone is required for E-Transfer';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateBankInfo()) {
      return;
    }

    // Convert empty strings to null and ensure proper types
    const cleanedData: Partial<LandlordProfile> = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      phone: formData.phone || null,
      businessInfo: {
        companyName: formData.businessInfo.companyName || null,
        businessAddress: formData.businessInfo.businessAddress || null,
        taxId: formData.businessInfo.taxId || null,
      },
      bankInfo: {
        bankName: formData.bankInfo.bankName || null,
        accountName: formData.bankInfo.accountName || null,
        accountNumber: formData.bankInfo.accountNumber || null,
        routingNumber: formData.bankInfo.routingNumber || null,
        eTransferEmail: formData.bankInfo.eTransferEmail || null,
        eTransferPhone: formData.bankInfo.eTransferPhone || null,
        preferredPaymentMethod: null
      },
      socialLinks: {
        linkedin: formData.socialLinks.linkedin || null,
        facebook: formData.socialLinks.facebook || null,
        instagram: formData.socialLinks.instagram || null,
        website: formData.socialLinks.website || null,
      },
      profile: {
        bio: formData.profile.bio || null,
        yearsOfExperience: formData.profile.yearsOfExperience || null,
      }
    };
    onSave(cleanedData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [section, field] = name.split('.');
      setFormData(prev => {
        const newData = {
          firstName: prev.firstName,
          lastName: prev.lastName,
          phone: prev.phone,
          businessInfo: { ...prev.businessInfo },
          bankInfo: { ...prev.bankInfo },
          socialLinks: { ...prev.socialLinks },
          profile: { ...prev.profile }
        };

        if (section === 'businessInfo') {
          newData.businessInfo = { ...prev.businessInfo, [field]: value };
        } else if (section === 'bankInfo') {
          newData.bankInfo = { ...prev.bankInfo, [field]: value };
        } else if (section === 'socialLinks') {
          newData.socialLinks = { ...prev.socialLinks, [field]: value };
        } else if (section === 'profile') {
          newData.profile = { ...prev.profile, [field]: value };
        }
        return newData;
      });
    } else {
      setFormData(prev => ({
        firstName: name === 'firstName' ? value : prev.firstName,
        lastName: name === 'lastName' ? value : prev.lastName,
        phone: name === 'phone' ? value : prev.phone,
        businessInfo: prev.businessInfo,
        bankInfo: prev.bankInfo,
        socialLinks: prev.socialLinks,
        profile: prev.profile
      }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Edit Profile</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Personal Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
              </div>
            </div>

            {/* Business Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Business Information</h3>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Company Name</label>
                  <input
                    type="text"
                    name="businessInfo.companyName"
                    value={formData.businessInfo.companyName}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Business Address</label>
                  <input
                    type="text"
                    name="businessInfo.businessAddress"
                    value={formData.businessInfo.businessAddress}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Tax ID</label>
                  <input
                    type="text"
                    name="businessInfo.taxId"
                    value={formData.businessInfo.taxId}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
              </div>
            </div>

            {/* Bank Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Payment Information</h3>
              <div className="grid grid-cols-1 gap-4">
                {/* Direct Deposit Fields */}
                <div>
                  <h4 className="text-md font-medium mb-3">Direct Deposit Details</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Bank Name</label>
                      <input
                        type="text"
                        name="bankInfo.bankName"
                        value={formData.bankInfo.bankName}
                        onChange={handleChange}
                        className={`mt-1 block w-full rounded-md border ${
                          errors['bankInfo.bankName'] ? 'border-red-500' : 'border-gray-300'
                        } px-3 py-2`}
                      />
                      {errors['bankInfo.bankName'] && (
                        <p className="mt-1 text-sm text-red-500">{errors['bankInfo.bankName']}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Account Name</label>
                      <input
                        type="text"
                        name="bankInfo.accountName"
                        value={formData.bankInfo.accountName}
                        onChange={handleChange}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Account Number</label>
                      <input
                        type="text"
                        name="bankInfo.accountNumber"
                        value={formData.bankInfo.accountNumber}
                        onChange={handleChange}
                        className={`mt-1 block w-full rounded-md border ${
                          errors['bankInfo.accountNumber'] ? 'border-red-500' : 'border-gray-300'
                        } px-3 py-2`}
                      />
                      {errors['bankInfo.accountNumber'] && (
                        <p className="mt-1 text-sm text-red-500">{errors['bankInfo.accountNumber']}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Routing Number</label>
                      <input
                        type="text"
                        name="bankInfo.routingNumber"
                        value={formData.bankInfo.routingNumber}
                        onChange={handleChange}
                        className={`mt-1 block w-full rounded-md border ${
                          errors['bankInfo.routingNumber'] ? 'border-red-500' : 'border-gray-300'
                        } px-3 py-2`}
                      />
                      {errors['bankInfo.routingNumber'] && (
                        <p className="mt-1 text-sm text-red-500">{errors['bankInfo.routingNumber']}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* E-Transfer Fields */}
                <div className="mt-6">
                  <h4 className="text-md font-medium mb-3">Interac e-Transfer Details</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">E-Transfer Email</label>
                      <input
                        type="email"
                        name="bankInfo.eTransferEmail"
                        value={formData.bankInfo.eTransferEmail}
                        onChange={handleChange}
                        className={`mt-1 block w-full rounded-md border ${
                          errors['bankInfo.eTransferEmail'] ? 'border-red-500' : 'border-gray-300'
                        } px-3 py-2`}
                      />
                      {errors['bankInfo.eTransferEmail'] && (
                        <p className="mt-1 text-sm text-red-500">{errors['bankInfo.eTransferEmail']}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">E-Transfer Phone</label>
                      <input
                        type="tel"
                        name="bankInfo.eTransferPhone"
                        value={formData.bankInfo.eTransferPhone}
                        onChange={handleChange}
                        className={`mt-1 block w-full rounded-md border ${
                          errors['bankInfo.eTransferPhone'] ? 'border-red-500' : 'border-gray-300'
                        } px-3 py-2`}
                      />
                      {errors['bankInfo.eTransferPhone'] && (
                        <p className="mt-1 text-sm text-red-500">{errors['bankInfo.eTransferPhone']}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Social Links</h3>
              <div className="grid grid-cols-1 gap-4">
                {Object.entries(formData.socialLinks).map(([platform, value]) => (
                  <div key={platform}>
                    <label className="block text-sm font-medium text-gray-700 capitalize">{platform}</label>
                    <input
                      type="url"
                      name={`socialLinks.${platform}`}
                      value={value}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                      placeholder={`Enter your ${platform} profile URL`}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Profile Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Additional Information</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700">Bio</label>
                <textarea
                  name="profile.bio"
                  value={formData.profile.bio}
                  onChange={handleChange}
                  rows={4}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Years of Experience</label>
                <input
                  type="number"
                  name="profile.yearsOfExperience"
                  value={formData.profile.yearsOfExperience}
                  onChange={handleChange}
                  min="0"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-start gap-6">
          <div className="w-24 h-24 rounded-full bg-gray-200 animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
            <div className="mt-4 flex gap-4">
              <div className="h-10 w-24 bg-gray-200 rounded animate-pulse" />
              <div className="h-10 w-32 bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <div className="h-6 w-48 bg-gray-200 rounded animate-pulse mb-4" />
        <div className="space-y-4">
          <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
          <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
          <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>
    </div>
  );
} 