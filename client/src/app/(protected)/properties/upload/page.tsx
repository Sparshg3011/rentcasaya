'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import imageCompression from 'browser-image-compression';
import apiService from '@/lib/api';
import type { PropertyData, PropertyResponse } from '@/lib/api';

export default function AddPropertyPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photos, setPhotos] = useState<File[]>([]);
  const [formData, setFormData] = useState<PropertyData>({
    address: '',
    price: 0,
    description: '',
    bedrooms: 1,
    bathrooms: 1,
    lat: 0,
    lng: 0,
  });

  const compressImage = async (file: File) => {
    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
    };
    
    try {
      const compressedFile = await imageCompression(file, options);
      return new File([compressedFile], file.name, { type: compressedFile.type });
    } catch (err) {
      console.error('Error compressing image:', err);
      return file;
    }
  };

  const handlePhotoChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const fileList = Array.from(e.target.files);
      if (fileList.length > 10) {
        setError('Maximum 10 photos allowed');
        return;
      }

      setLoading(true);
      try {
        // Compress all images in parallel
        const compressedFiles = await Promise.all(
          fileList.map(file => compressImage(file))
        );
        setPhotos(compressedFiles);
      } catch (err) {
        console.error('Error processing images:', err);
        setError('Error processing images. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  }, []);

  const handleAddressChange = async (address: string) => {
    setFormData(prev => ({ ...prev, address }));
    
    // Get coordinates from address using a geocoding service
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`
      );
      const data = await response.json();
      
      if (data.results && data.results[0]?.geometry?.location) {
        const { lat, lng } = data.results[0].geometry.location;
        setFormData(prev => ({ ...prev, lat, lng }));
      }
    } catch (err) {
      console.error('Failed to get coordinates:', err);
      // Don't show error to user, just use default coordinates
      setFormData(prev => ({ ...prev, lat: 0, lng: 0 }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Clean up the data before sending
      const propertyData: PropertyData = {
        address: formData.address,
        price: formData.price,
        bedrooms: formData.bedrooms,
        description: formData.description || undefined,
        bathrooms: formData.bathrooms || undefined,
        lat: formData.lat || undefined,
        lng: formData.lng || undefined,
      };

      // Log the data we're sending
      console.log('Sending property data:', propertyData);

      // First, create the property
      const { data } = await apiService.landlord.addProperty(propertyData);
      const propertyId = data.id;

      // Then, if there are photos, upload them
      if (photos.length > 0) {
        const formData = new FormData();
        // Use 'photos' instead of 'photos[]' as the field name
        photos.forEach(photo => {
          formData.append('photos', photo);
        });
        
        await apiService.landlord.uploadPropertyPhotos(propertyId, formData);
      }

      router.push('/properties');
    } catch (err: any) {
      console.error('Error creating property:', err.response?.data || err);
      setError(err.response?.data?.error || err.message || 'Failed to create property');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Add New Property</h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Address</label>
          <input
            type="text"
            required
            value={formData.address}
            onChange={e => handleAddressChange(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            placeholder="Enter full address"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Price (per month)</label>
          <div className="mt-1 relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-500 sm:text-sm">$</span>
            </div>
            <input
              type="number"
              required
              min="0"
              value={formData.price}
              onChange={e => setFormData(prev => ({ ...prev, price: Number(e.target.value) }))}
              className="pl-7 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              placeholder="0.00"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            value={formData.description}
            onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            rows={4}
            placeholder="Describe your property..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Bedrooms</label>
            <input
              type="number"
              required
              min="0"
              value={formData.bedrooms}
              onChange={e => setFormData(prev => ({ ...prev, bedrooms: Number(e.target.value) }))}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Bathrooms</label>
            <input
              type="number"
              min="0"
              step="0.5"
              value={formData.bathrooms}
              onChange={e => setFormData(prev => ({ ...prev, bathrooms: Number(e.target.value) }))}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Photos (Max 10)</label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handlePhotoChange}
            className="mt-1 block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-indigo-50 file:text-indigo-700
              hover:file:bg-indigo-100"
          />
          {photos.length > 0 && (
            <p className="mt-2 text-sm text-gray-500">{photos.length} photos selected</p>
          )}
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Property'}
          </button>
        </div>
      </form>
    </div>
  );
} 