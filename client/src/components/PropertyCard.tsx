'use client';

import React from 'react';
import { MapPin, Car, Bath, Square } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface PropertyCardProps {
  image: string;
  title: string;
  location: string;
  forSale?: boolean;
  forRent?: boolean;
  beds: number;
  baths: number;
  sqft: number;
}

export default function PropertyCard({
  image,
  title,
  location,
  forSale,
  forRent,
  beds,
  baths,
  sqft,
}: PropertyCardProps) {
  // Convert title to URL-friendly slug
  const slug = title.toLowerCase().replace(/\s+/g, '-');

  return (
    <Link href={`/property/${slug}`} className="block">
      <motion.div 
        whileHover={{ scale: 0.98 }}
        className="bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
      >
        <div className="relative w-full aspect-[4/3]">
          <Image 
            src={image} 
            alt={title} 
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="absolute top-4 left-4">
            {forSale && (
              <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm">
                For Sale
              </span>
            )}
            {forRent && (
              <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm">
                For Rent
              </span>
            )}
          </div>
        </div>
        
        <div className="p-6">
          <div className="flex items-center gap-2 text-gray-500 mb-2">
            <MapPin className="w-4 h-4" />
            <span className="text-sm">{location}</span>
          </div>
          
          <h3 className="text-xl font-semibold mb-4">{title}</h3>
          
          <div className="flex items-center justify-between text-gray-500">
            <div className="flex items-center gap-2">
              <Car className="w-4 h-4" />
              <span>{beds}</span>
            </div>
            <div className="flex items-center gap-2">
              <Bath className="w-4 h-4" />
              <span>{baths}</span>
            </div>
            <div className="flex items-center gap-2">
              <Square className="w-4 h-4" />
              <span>{sqft} sq.ft</span>
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}