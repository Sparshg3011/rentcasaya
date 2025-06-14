'use client';

import React, { useEffect, useState } from 'react';
import SearchBar from '@/components/SearchBar';
import Properties from '@/components/Properties';
import { PropertyProvider } from '@/context/PropertyContext';
import Link from 'next/link';
import { Heart, MapPin } from 'lucide-react';
import dynamic from 'next/dynamic';

// Dynamically import MapView with no SSR to avoid Leaflet server-side issues
const MapView = dynamic(() => import('@/components/MapView'), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white rounded-xl p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading map...</p>
      </div>
    </div>
  )
});

export default function PropertiesPage() {
  const [userMode, setUserMode] = useState<string | null>(null);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    const mode = localStorage.getItem('userMode');
    setUserMode(mode);
  }, []);

  return (
    <PropertyProvider>
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h1 className="text-3xl font-bold">Properties</h1>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => setShowMap(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap"
              >
                <MapPin className="w-5 h-5" />
                View on Map
              </button>
              {userMode === 'tenant' && (
                <Link
                  href="/favorites"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                >
                  <Heart className="w-5 h-5" />
                  My Favorites
                </Link>
              )}
            </div>
          </div>
        </div>
        <SearchBar />
        <Properties />
        
        {/* Map Modal */}
        <MapView isOpen={showMap} onClose={() => setShowMap(false)} />
      </main>
    </PropertyProvider>
  );
} 