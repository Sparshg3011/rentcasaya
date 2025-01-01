'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import propertyData from '@/data/properties.json';

interface PropertyContextType {
  properties: typeof propertyData.properties;
  filteredProperties: typeof propertyData.properties;
  types: string[];
  categories: string[];
  bedrooms: number[];
  filters: {
    type: string;
    bedroom: number | null;
    category: string;
    search: string;
  };
  setFilters: React.Dispatch<React.SetStateAction<{
    type: string;
    bedroom: number | null;
    category: string;
    search: string;
  }>>;
}

const PropertyContext = createContext<PropertyContextType | undefined>(undefined);

export function PropertyProvider({ children }: { children: React.ReactNode }) {
  const initialFilters: {
    type: string;
    bedroom: number | null;
    category: string;
    search: string;
  } = {
    type: '',
    bedroom: null,
    category: '',
    search: ''
  };

  const [filters, setFilters] = useState<typeof initialFilters>(initialFilters);

  const [filteredProperties, setFilteredProperties] = useState(propertyData.properties);

  useEffect(() => {
    let result = propertyData.properties;

    if (filters.type) {
      result = result.filter(property => property.type === filters.type);
    }

    if (filters.bedroom) {
      result = result.filter(property => property.beds === filters.bedroom);
    }

    if (filters.category) {
      result = result.filter(property => property.category === filters.category);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(property =>
        property.title.toLowerCase().includes(searchLower) ||
        property.location.toLowerCase().includes(searchLower)
      );
    }

    setFilteredProperties(result);
  }, [filters]);

  return (
    <PropertyContext.Provider value={{
      properties: propertyData.properties,
      filteredProperties,
      types: propertyData.types,
      categories: propertyData.categories,
      bedrooms: propertyData.bedrooms,
      filters,
      setFilters
    }}>
      {children}
    </PropertyContext.Provider>
  );
}

export function useProperty() {
  const context = useContext(PropertyContext);
  if (context === undefined) {
    throw new Error('useProperty must be used within a PropertyProvider');
  }
  return context;
} 