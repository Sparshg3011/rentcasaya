'use client';

import { useEffect, useState } from 'react';
import { User } from 'lucide-react';
import { getLandlordProfile } from '@/lib/api';
import type { LandlordProfile } from '@/lib/api';
import useUserMode from '@/hooks/useUserMode';
import Link from 'next/link';

export default function ProfilePage() {
  const [profile, setProfile] = useState<LandlordProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const { userMode, isLoading } = useUserMode();

  useEffect(() => {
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

    fetchProfile();
  }, []);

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
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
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