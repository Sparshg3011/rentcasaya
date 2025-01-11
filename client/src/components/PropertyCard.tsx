'use client';

import React from 'react';
import Image from 'next/image';
import { Bed, Bath, Home } from 'lucide-react';
import Link from 'next/link';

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
                <span>{bathrooms} bath{bathrooms > 1 ? 's' : ''}</span>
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