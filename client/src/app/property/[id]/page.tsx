'use client';

import React, { useState } from 'react';
import { Download, MapPin, Maximize2, Minimize2, X } from 'lucide-react';
import Image from 'next/image';
import BookCall from '@/components/BookCall';
import PropertyCarousel from '@/components/PropertyCarousel';
import ContractModal from '@/components/ContractModal';

export default function PropertyPage() {
  const property = {
    title: "Urban Loft Living",
    type: "For rent",
    price: 2000,
    bedrooms: 1,
    bathrooms: 1,
    sqft: 1200,
    location: "567 Queen Street East, Toronto, ON",
    description: "Experience modern city living in this stunning urban loft. Located in the heart of downtown, this contemporary condo features open-concept living spaces, high ceilings, and abundant natural light. Perfect for young professionals or anyone seeking a stylish, low-maintenance lifestyle in a prime location.",
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80",
    details: {
      Size: "1,200 Sq.ft",
      BuiltYear: "2020",
      FloorPlan: "1",
      Bedrooms: "1",
      Bathrooms: "1",
      ParkingLots: "1"
    },
    amenities: [
      "Fitness Center",
      "Pet-Friendly Facilities",
      "Business Center",
      "Air Conditioning",
      "Elevator"
    ]
  };

  const [showModal, setShowModal] = useState(false);
  const [contractGenerated, setContractGenerated] = useState(false);
  const [showPdfPreview, setShowPdfPreview] = useState(false);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = '/leases/AI-generated-lease.pdf';
    link.download = 'AI-generated-lease.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePreviewLease = () => {
    setShowPdfPreview(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8">
        <div className="flex flex-col gap-2 sm:gap-4">
          <span className="inline-block px-3 py-1 bg-blue-600 text-white rounded-full w-fit text-sm">
            {property.type}
          </span>
          
          <h1 className="text-2xl sm:text-4xl font-semibold">{property.title}</h1>
          
          <div className="flex flex-col sm:flex-row sm:justify-between">
            <div className="flex flex-wrap items-center gap-4 text-gray-600 text-sm sm:text-base">
              <span>{property.bedrooms} Bedrooms</span>
              <span className="hidden sm:inline">•</span>
              <span>{property.bathrooms} Bathrooms</span>
              <span className="hidden sm:inline">•</span>
              <span>{property.sqft} sq.ft</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600 mt-2 sm:mt-0">
              <MapPin className="w-5 h-5" />
              <span className="text-base">{property.location}</span>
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
          <Image 
            src={property.image} 
            alt={property.title}
            fill
            className="object-cover"
            sizes="(max-width: 1280px) 100vw, 1280px"
            priority
          />
        </div>
        
        {/* Action Buttons Bar */}
        <div className="grid grid-cols-4 divide-x divide-gray-200 border-x border-b border-gray-200 bg-white rounded-b-3xl">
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

          <button 
            onClick={() => setShowModal(true)}
            className="flex flex-col items-center justify-center py-4 hover:bg-gray-50 transition-colors group"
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
              className="mb-2"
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
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 font-medium">
              {contractGenerated ? 'Re-apply' : 'Apply with AI'}
            </span>
          </button>

          {!contractGenerated && (
            <button 
              onClick={() => {/* handle save action */}}
              className="flex flex-col items-center justify-center py-4 hover:bg-gray-50 transition-colors group"
            >
              <svg 
                width="24" 
                height="24" 
                viewBox="0 0 24 24" 
                className="stroke-blue-600 mb-2 group-hover:stroke-blue-700"
                fill="none"
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
              <span className="text-blue-600 font-medium group-hover:text-blue-700">Save</span>
            </button>
          )}

          {contractGenerated && (
            <button 
              onClick={handlePreviewLease}
              className="flex flex-col items-center justify-center py-4 hover:bg-gray-50 transition-colors group"
            >
              <svg 
                width="24" 
                height="24" 
                viewBox="0 0 24 24" 
                fill="none" 
                className="stroke-blue-600 mb-2 group-hover:stroke-blue-700"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <path d="M14 2v6h6"/>
                <path d="M16 13H8"/>
                <path d="M16 17H8"/>
                <path d="M10 9H8"/>
              </svg>
              <span className="text-blue-600 font-medium group-hover:text-blue-700">Preview Lease</span>
            </button>
          )}

          <button 
            className="flex flex-col items-center justify-center py-4 hover:bg-gray-50 transition-colors group"
            onClick={() => {/* handle share action to be added */}}
          >
            <svg 
              width="24" 
              height="24" 
              viewBox="0 0 24 24" 
              fill="none" 
              className="stroke-blue-600 mb-2 group-hover:stroke-blue-700"
            >
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
              <polyline points="16 6 12 2 8 6"/>
              <line x1="12" y1="2" x2="12" y2="15"/>
            </svg>
            <span className="text-blue-600 font-medium group-hover:text-blue-700">Share</span>
          </button>
        </div>
      </div>

      {/* Description */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <p className="text-xl text-gray-600 leading-relaxed">
          {property.description}
        </p>
      </div>

      {/* Property Details */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          {/* Details Table */}
          <div className="space-y-6">
            <h3 className="text-2xl font-semibold">Property Details</h3>
            <div className="space-y-4">
              {Object.entries(property.details).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between py-4 border-b border-gray-200">
                  <span className="text-gray-600">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Floor Plan */}
          <div className="space-y-6">
            <h3 className="text-2xl font-semibold">Floor Plan</h3>
            <div className="relative w-full aspect-[2860/2600] border border-gray-200 rounded-xl overflow-hidden bg-white">
              <Image 
                src="/floor-plan.png" 
                alt="Floor Plan"
                fill
                className="object-fill"
                sizes="(max-width: 1280px) 50vw, 33vw"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Amenities */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid gap-x-24 grid-cols-auto-fit">
          <div className="py-6">
            <h3 className="text-[2.5rem] font-normal">Amenities Included:</h3>
          </div>
          
          <div className="space-y-8 py-8">
            {property.amenities.map((amenity) => (
              <div key={amenity} className="flex items-center gap-6">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6 flex-shrink-0">
                  <path 
                    fillRule="evenodd" 
                    clipRule="evenodd" 
                    d="M21.229 6.604a1 1 0 0 1 0 1.414L10.256 18.99a1 1 0 0 1-1.408.006l-6.185-6.075a1 1 0 0 1-.013-1.414l.7-.714a1 1 0 0 1 1.415-.013l4.771 4.687 9.571-9.572a1 1 0 0 1 1.415 0l.707.708Z" 
                    fill="#03f"
                  />
                </svg>
                <span className="text-[1.75rem] font-normal">{amenity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <PropertyCarousel />

      <ContractModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        propertyDetails={property}
        onContractGenerated={() => setContractGenerated(true)}
        source="property"
      />

      <PdfPreviewModal
        isOpen={showPdfPreview}
        onClose={() => setShowPdfPreview(false)}
      />
    </div>
  );
}

const PdfPreviewModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  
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

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className={`bg-white rounded-3xl p-8 transition-all duration-300 ${
        isFullscreen 
          ? 'fixed inset-0 m-0 rounded-none max-w-none' 
          : 'max-w-xl w-full my-auto relative min-h-fit max-h-[90vh]'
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

        <div className="flex justify-center">
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download
          </button>
        </div>
      </div>
    </div>
  );
};