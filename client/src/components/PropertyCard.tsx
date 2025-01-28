'use client';

import React from 'react';
import Image from 'next/image';
import { Bed, Bath, Home, Heart } from 'lucide-react';
import Link from 'next/link';
import { useFavorites } from '@/context/FavoritesContext';

interface PropertyCardProps {
  property: {
    id: string;
    address: string;
    price: number;
    bedrooms: number;
    bathrooms?: number;
    photos: string[] | null;
    type?: string;
  };
}

export default function PropertyCard({ property }: PropertyCardProps) {
  const { id, address, price, bedrooms, bathrooms, photos, type } = property;
  const { addToFavorites, removeFromFavorites, isPropertyFavorited, loading } = useFavorites();
  const [userMode, setUserMode] = React.useState<string | null>(null);

  React.useEffect(() => {
    // Get the user mode from localStorage
    const mode = localStorage.getItem('userMode');
    setUserMode(mode);
  }, []);

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent the Link navigation
    if (isPropertyFavorited(id)) {
      await removeFromFavorites(id);
    } else {
      await addToFavorites(id);
    }
  };
  
  return (
    <Link href={`/properties/${id}`} className="block">
      <div className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
        <div className="relative h-48 w-full">
          <Image
            src={photos?.[0] || '/sample-house.jpg'}
            alt={address}
            fill
            className="object-cover"
          />
          {userMode === 'tenant' && (
            <button
              onClick={handleFavoriteClick}
              disabled={loading}
              className={`absolute top-4 right-4 p-2 rounded-full ${
                isPropertyFavorited(id)
                  ? 'bg-red-500 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              } transition-colors`}
            >
              <Heart
                className={`w-5 h-5 ${isPropertyFavorited(id) ? 'fill-current' : ''}`}
              />
            </button>
          )}
        </div>
        
        <div className="p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{address}</h3>
          
          <div className="flex items-center gap-4 text-gray-600 mb-3">
            <div className="flex items-center gap-1">
              <Bed className="w-4 h-4" />
              <span>{bedrooms} bed{bedrooms > 1 ? 's' : ''}</span>
            </div>
            
            {bathrooms && (
              <div className="flex items-center gap-1">
                <Bath className="w-4 h-4" />
                <span>{bathrooms.toFixed(1)} bath{bathrooms > 1 ? 's' : ''}</span>
              </div>
            )}
            
            {type && (
              <div className="flex items-center gap-1">
                <Home className="w-4 h-4" />
                <span>{type}</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center justify-between">
            <p className="text-xl font-bold text-blue-600">
              ${price.toLocaleString()}/mo
            </p>
            <span className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              View Details
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}