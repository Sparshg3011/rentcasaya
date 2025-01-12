'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Trash2, ArrowLeft, Check, X, MapPin, Heart, Share2 } from 'lucide-react';
import apiService from '@/lib/api';
import type { PropertyResponse } from '@/lib/api';
import Link from 'next/link';
import useUserMode from '@/hooks/useUserMode';
import PropertyApplicationModal from '@/components/PropertyApplicationModal';
import useFavorites from '@/hooks/useFavorites';

interface Application {
  id: string;
  tenantId: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
  tenant: {
    name: string;
    email: string;
  };
  hasId: boolean;
  hasBankStatement: boolean;
  hasForm140: boolean;
}

// Extend PropertyResponse to include applications
interface ExtendedPropertyResponse extends PropertyResponse {
  applications?: Application[];
}

function ApplicationsList({ propertyId }: { propertyId: string }) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchApplications();
  }, [propertyId]);

  const fetchApplications = async () => {
    try {
      const response = await apiService.landlord.getPropertyApplications(propertyId);
      const applicationsData = Array.isArray(response.data) ? response.data : 
        (response.data && typeof response.data === 'object' && 'applications' in response.data) ? 
        response.data.applications : [];
      setApplications(applicationsData as Application[]);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (applicationId: string, status: 'Approved' | 'Rejected') => {
    try {
      await apiService.landlord.updateApplicationStatus(propertyId, applicationId, status);
      await fetchApplications(); // Refresh the list
    } catch (err: any) {
      console.error('Error updating application status:', err);
    }
  };

  if (loading) return <div className="animate-pulse h-20 bg-gray-100 rounded" />;
  if (error) return <div className="text-red-500">{error}</div>;
  if (applications.length === 0) return <div className="text-gray-500">No applications yet</div>;

  return (
    <div className="space-y-4">
      {applications.map((application) => (
        <div key={application.id} className="border rounded-lg p-4">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-semibold">{application.tenant.name}</h3>
              <p className="text-sm text-gray-600">{application.tenant.email}</p>
              <p className="text-sm text-gray-600">
                Applied on {new Date(application.createdAt).toLocaleDateString()}
              </p>
              <div className="mt-2 space-x-2">
                {application.hasId && (
                  <span className="inline-block px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
                    ID Verified
                  </span>
                )}
                {application.hasBankStatement && (
                  <span className="inline-block px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
                    Bank Statement
                  </span>
                )}
                {application.hasForm140 && (
                  <span className="inline-block px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
                    Form 140
                  </span>
                )}
              </div>
            </div>
            {application.status === 'Pending' && (
              <div className="flex gap-2">
                <button
                  onClick={() => handleStatusUpdate(application.id, 'Approved')}
                  className="p-2 text-green-600 hover:bg-green-50 rounded-full"
                >
                  <Check className="w-5 h-5" />
                </button>
                <button
                  onClick={() => handleStatusUpdate(application.id, 'Rejected')}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
            {application.status !== 'Pending' && (
              <span
                className={`px-2 py-1 text-sm rounded ${
                  application.status === 'Approved'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {application.status}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PropertyDetailPage({ params }: { params: { propertyId: string } }) {
  const [property, setProperty] = useState<ExtendedPropertyResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState<string | null>(null);
  const router = useRouter();
  const { userMode, isLoading: isUserModeLoading } = useUserMode();
  const { addToFavorites, removeFromFavorites, isPropertyFavorited, loading: favoriteLoading } = useFavorites();

  useEffect(() => {
    if (!isUserModeLoading) {
      fetchProperty();
      if (userMode === 'tenant') {
        checkApplication();
      }
    }
  }, [params.propertyId, userMode, isUserModeLoading]);

  const fetchProperty = async () => {
    try {
      let response;
      if (userMode === 'landlord') {
        response = await apiService.landlord.getProperty(params.propertyId);
      } else {
        response = await apiService.properties.getPublicProperty(params.propertyId);
      }
      
      if (response.data) {
        setProperty(response.data as ExtendedPropertyResponse);
      }
    } catch (error) {
      console.error('Error fetching property:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkApplication = async () => {
    try {
      const response = await apiService.tenants.checkApplicationExists(params.propertyId);
      setHasApplied(response.data.hasApplied);
      setApplicationStatus(response.data.application?.status || null);
    } catch (err) {
      console.error('Error checking application:', err);
    }
  };

  const handleDelete = async () => {
    try {
      await apiService.landlord.deleteProperty(params.propertyId);
      router.push('/properties');
    } catch (error) {
      console.error('Error deleting property:', error);
    }
  };

  const handleApplicationSuccess = () => {
    setShowApplicationModal(false);
    checkApplication();
  };

  if (loading || isUserModeLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <h1 className="text-2xl font-semibold text-gray-800 mb-4">Property Not Found</h1>
        <p className="text-gray-600">The property you're looking for doesn't exist or has been removed.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8">
        <Link 
          href="/properties" 
          className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Properties
        </Link>

        <div className="flex flex-col gap-2 sm:gap-4">
          <div className="flex justify-between items-start">
            <span className="inline-block px-3 py-1 bg-blue-600 text-white rounded-full w-fit text-sm">
              For rent
            </span>
            {userMode === 'landlord' && (
              <div className="flex gap-4">
                <button
                  onClick={() => setShowEditModal(true)}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Pencil className="w-4 h-4 mr-2" />
                  Edit
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="inline-flex items-center px-4 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </button>
              </div>
            )}
          </div>
          
          <h1 className="text-2xl sm:text-4xl font-semibold">{property.address}</h1>
          
          <div className="flex flex-col sm:flex-row sm:justify-between">
            <div className="flex flex-wrap items-center gap-4 text-gray-600 text-sm sm:text-base">
              <span>{property.bedrooms} Bedrooms</span>
              <span className="hidden sm:inline">•</span>
              <span>{property.bathrooms} Bathrooms</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600 mt-2 sm:mt-0">
              <MapPin className="w-5 h-5" />
              <span className="text-base">{property.address}</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <h2 className="text-2xl sm:text-4xl font-bold">$ {property.price}</h2>
          </div>
        </div>
      </div>

      {/* Main Image */}
      <div className="max-w-4xl mx-auto px-6 mt-4">
        <div className="relative w-full aspect-[16/9] rounded-t-3xl overflow-hidden">
          {property.photos && property.photos[0] ? (
            <img 
              src={property.photos[0]} 
              alt={property.address}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
              <span className="text-gray-400">No image available</span>
            </div>
          )}
        </div>
        
        {/* Action Buttons Bar */}
        <div className="grid grid-cols-4 divide-x divide-gray-200 border-x border-b border-gray-200 bg-white rounded-b-3xl">
          {/* 3D Tour Button - Visible to all */}
          <button 
            onClick={() => {/* handle tour action */}}
            className="flex flex-col items-center justify-center py-4 hover:bg-gray-50 transition-colors group"
          >
            <svg 
              width="24" 
              height="24" 
              viewBox="0 0 24 24" 
              className="stroke-blue-600 mb-2 group-hover:stroke-blue-700"
              fill="none"
            >
              <path d="M2.23,5.4H5.16a2,2,0,0,1,2,2h0a2,2,0,0,1-1.95,2H3.21"/>
              <path d="M2.23,13.22H5.16a2,2,0,0,0,2-2h0a2,2,0,0,0-1.95-2H3.21"/>
              <circle cx="12" cy="11.27" r="1.95"/>
              <path d="M10.05,11.27v-2A3.91,3.91,0,0,1,14,5.4h0"/>
              <rect x="16.89" y="5.4" width="3.91" height="7.82" rx="1.95"/>
              <line x1="22.75" y1="2.47" x2="22.75" y2="4.43"/>
              <path d="M1.25,15.18c0,1.92,3.91,3.9,8.85,3.85"/>
              <path d="M14,19c4.89.06,8.8-1.93,8.8-3.84"/>
              <polyline points="7.6 16.52 10.11 19.02 7.6 21.53"/>
            </svg>
            <span className="text-blue-600 font-medium group-hover:text-blue-700">3D Tour</span>
          </button>

          {userMode === 'tenant' && (
            <button 
              onClick={() => setShowApplicationModal(true)}
              className="flex flex-col items-center justify-center py-4 hover:bg-gray-50 transition-colors group"
              disabled={hasApplied}
            >
              <svg 
                width="24" 
                height="24" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="url(#gradient)" 
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`mb-2 ${hasApplied ? 'opacity-50' : ''}`}
              >
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#A855F7" />
                    <stop offset="50%" stopColor="#EC4899" />
                    <stop offset="100%" stopColor="#EF4444" />
                  </linearGradient>
                </defs>
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              <span className={`text-transparent bg-clip-text bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 font-medium ${hasApplied ? 'opacity-50' : ''}`}>
                {hasApplied ? (applicationStatus === 'Pending' ? 'Applied' : applicationStatus) : 'Apply Now'}
              </span>
            </button>
          )}

          {userMode === 'tenant' && (
            <button 
              onClick={async () => {
                const isFavorited = isPropertyFavorited(params.propertyId);
                try {
                  if (isFavorited) {
                    await removeFromFavorites(params.propertyId);
                  } else {
                    await addToFavorites(params.propertyId);
                  }
                } catch (err) {
                  console.error('Error toggling favorite:', err);
                }
              }}
              disabled={favoriteLoading}
              className="flex flex-col items-center justify-center py-4 hover:bg-gray-50 transition-colors group"
            >
              <Heart
                className={`w-6 h-6 mb-2 ${
                  isPropertyFavorited(params.propertyId)
                    ? 'fill-red-500 stroke-red-500'
                    : 'stroke-blue-600 group-hover:stroke-blue-700'
                }`}
              />
              <span className={`font-medium ${
                isPropertyFavorited(params.propertyId)
                  ? 'text-red-500'
                  : 'text-blue-600 group-hover:text-blue-700'
              }`}>
                {isPropertyFavorited(params.propertyId) ? 'Saved' : 'Save'}
              </span>
            </button>
          )}

          {/* Share Button - Visible to all */}
          <button 
            className="flex flex-col items-center justify-center py-4 hover:bg-gray-50 transition-colors group"
            onClick={() => {/* handle share action */}}
          >
            <Share2 className="w-6 h-6 mb-2 stroke-blue-600 group-hover:stroke-blue-700" />
            <span className="text-blue-600 font-medium group-hover:text-blue-700">Share</span>
          </button>

          {userMode === 'landlord' && (
            <>
              {/* Status Button - For Landlords */}
              <button 
                className="flex flex-col items-center justify-center py-4 hover:bg-gray-50 transition-colors group"
              >
                <div className={`px-3 py-1 rounded-full text-sm font-medium mb-2 ${
                  property.applications?.some(app => app.status === 'Approved') 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-blue-100 text-blue-800'
                }`}>
                  {property.applications?.some(app => app.status === 'Approved') ? 'Rented' : 'Available'}
                </div>
                <span className="text-gray-600">Status</span>
              </button>

              {/* Update Details Button */}
              <button 
                onClick={() => setShowEditModal(true)}
                className="flex flex-col items-center justify-center py-4 hover:bg-gray-50 transition-colors group"
              >
                <Pencil className="w-6 h-6 mb-2 stroke-blue-600 group-hover:stroke-blue-700" />
                <span className="text-blue-600 font-medium group-hover:text-blue-700">Update</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <p className="text-xl text-gray-600 leading-relaxed">
          {property.description || 'No description provided.'}
        </p>
      </div>

      {/* Property Details */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          {/* Details Table */}
          <div className="space-y-6">
            <h3 className="text-2xl font-semibold">Property Details</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-4 border-b border-gray-200">
                <span className="text-gray-600">Price</span>
                <span className="font-medium">${property.price}</span>
              </div>
              <div className="flex items-center justify-between py-4 border-b border-gray-200">
                <span className="text-gray-600">Bedrooms</span>
                <span className="font-medium">{property.bedrooms}</span>
              </div>
              <div className="flex items-center justify-between py-4 border-b border-gray-200">
                <span className="text-gray-600">Bathrooms</span>
                <span className="font-medium">{property.bathrooms}</span>
              </div>
            </div>
          </div>

          {/* Additional Photos */}
          {property.photos && property.photos.length > 1 && (
            <div className="space-y-6">
              <h3 className="text-2xl font-semibold">More Photos</h3>
              <div className="grid grid-cols-2 gap-4">
                {property.photos.slice(1).map((photo, index) => (
                  <div key={index} className="aspect-square rounded-lg overflow-hidden">
                    <img 
                      src={photo}
                      alt={`${property.address} - ${index + 2}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Applications Section - Only show for landlords */}
      {userMode === 'landlord' && (
        <div className="max-w-4xl mx-auto px-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold mb-4">Applications</h2>
            <ApplicationsList propertyId={params.propertyId} />
          </div>
        </div>
      )}

      {/* Modals */}
      {showEditModal && userMode === 'landlord' && (
        <EditPropertyModal
          property={property}
          onClose={() => setShowEditModal(false)}
          onSave={async (updatedData) => {
            try {
              await apiService.landlord.updateProperty(params.propertyId, updatedData);
              await fetchProperty();
              setShowEditModal(false);
            } catch (error) {
              console.error('Error updating property:', error);
            }
          }}
        />
      )}

      {showDeleteConfirm && userMode === 'landlord' && (
        <DeleteConfirmModal
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
          propertyAddress={property.address}
        />
      )}

      {showApplicationModal && userMode === 'tenant' && (
        <PropertyApplicationModal
          isOpen={showApplicationModal}
          onClose={() => setShowApplicationModal(false)}
          propertyId={params.propertyId}
          onSuccess={handleApplicationSuccess}
        />
      )}
    </div>
  );
}

interface EditPropertyModalProps {
  property: ExtendedPropertyResponse;
  onClose: () => void;
  onSave: (data: Partial<ExtendedPropertyResponse>) => void;
}

function EditPropertyModal({ property, onClose, onSave }: EditPropertyModalProps) {
  const [formData, setFormData] = useState({
    address: property.address,
    price: property.price,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms || 1,
    description: property.description || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' || name === 'bedrooms' || name === 'bathrooms' 
        ? Number(value) 
        : value
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold">Edit Property</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <ArrowLeft className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Price</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  min="0"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Bedrooms</label>
                <input
                  type="number"
                  name="bedrooms"
                  value={formData.bedrooms}
                  onChange={handleChange}
                  min="0"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Bathrooms</label>
                <input
                  type="number"
                  name="bathrooms"
                  value={formData.bathrooms}
                  onChange={handleChange}
                  min="0"
                  step="0.5"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>

            <div className="flex justify-end gap-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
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

function DeleteConfirmModal({ 
  onConfirm, 
  onCancel,
  propertyAddress 
}: { 
  onConfirm: () => void; 
  onCancel: () => void;
  propertyAddress: string;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <h2 className="text-2xl font-semibold mb-4">Delete Property</h2>
        <p className="text-gray-600 mb-6">
          Are you sure you want to delete the property at <strong>{propertyAddress}</strong>? 
          This action cannot be undone.
        </p>
        <div className="flex justify-end gap-4">
          <button
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Delete Property
          </button>
        </div>
      </div>
    </div>
  );
}

function PropertySkeleton() {
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="h-4 w-24 bg-gray-200 rounded animate-pulse mb-6" />
      <div className="flex justify-between items-start mb-6">
        <div className="h-8 w-64 bg-gray-200 rounded animate-pulse" />
        <div className="flex gap-4">
          <div className="h-10 w-24 bg-gray-200 rounded animate-pulse" />
          <div className="h-10 w-24 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="aspect-video bg-gray-200 rounded animate-pulse" />
          <div className="space-y-4">
            <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
            <div className="grid grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-200 rounded animate-pulse" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 