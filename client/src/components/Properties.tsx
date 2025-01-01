'use client';

import React from 'react';
import { motion } from 'framer-motion';
import PropertyCard from './PropertyCard';
import { useProperty } from '@/context/PropertyContext';

export default function Properties() {
  const { filteredProperties } = useProperty();

  return (
    <div className="px-4 py-8 md:px-6 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filteredProperties.map((property, index) => (
          <motion.div
            key={property.id}
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ 
              duration: 0.5,
              delay: index * 0.1,
              ease: [0, 0.71, 0.2, 1.01]
            }}
          >
            <PropertyCard {...property} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}