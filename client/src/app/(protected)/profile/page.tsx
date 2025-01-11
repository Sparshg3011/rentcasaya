'use client';

import { useEffect, useState } from 'react';
import { User, X } from 'lucide-react';
import { getLandlordProfile } from '@/lib/api';
import apiService from '@/lib/api';
import type { LandlordProfile } from '@/lib/api';
import useUserMode from '@/hooks/useUserMode';
import Link from 'next/link';

export default function ProfilePage() {
  const [profile, setProfile] = useState<LandlordProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const { userMode, isLoading } = useUserMode();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await getLandlordProfile();
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (updatedData: Partial<LandlordProfile>) => {
    try {
      // Flatten the nested structure to match database schema
      const flattenedData = {
        firstName: updatedData.firstName,
        lastName: updatedData.lastName,
        phone: updatedData.phone,
        // Social links
        linkedinUrl: updatedData.socialLinks?.linkedin,
        facebookUrl: updatedData.socialLinks?.facebook,
        instagramUrl: updatedData.socialLinks?.instagram,
        websiteUrl: updatedData.socialLinks?.website,
        // Business info
        companyName: updatedData.businessInfo?.companyName,
        businessAddress: updatedData.businessInfo?.businessAddress,
        taxId: updatedData.businessInfo?.taxId,
        // Profile info
        bio: updatedData.profile?.bio,
        yearsOfExperience: updatedData.profile?.yearsOfExperience,
      };

      await apiService.landlord.updateProfile(flattenedData);
      await fetchProfile(); // Refresh the profile data
      setShowEditModal(false);
    } catch (error) {
      console.error('Error updating profile:', error);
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
          <div className="relative w-24 h-24 rounded-full overflow-hidden bg-gray-200">
            {profile.profileImage ? (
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Convert null or empty string values to null
    const cleanedData = {
      ...formData,
      phone: formData.phone || null,
      businessInfo: {
        companyName: formData.businessInfo.companyName || null,
        businessAddress: formData.businessInfo.businessAddress || null,
        taxId: formData.businessInfo.taxId || null,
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [section, field] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [section]: {
          ...prev[section as keyof typeof prev],
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold">Edit Profile</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Personal Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Business Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Business Information</h3>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Company Name</label>
                  <input
                    type="text"
                    name="businessInfo.companyName"
                    value={formData.businessInfo.companyName}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Business Address</label>
                  <input
                    type="text"
                    name="businessInfo.businessAddress"
                    value={formData.businessInfo.businessAddress}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Tax ID</label>
                  <input
                    type="text"
                    name="businessInfo.taxId"
                    value={formData.businessInfo.taxId}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Social Links</h3>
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