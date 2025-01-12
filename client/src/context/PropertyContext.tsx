'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import apiService from '@/lib/api';
import type { PropertyResponse } from '@/lib/api';

// Extend PropertyResponse to include the missing fields
interface ExtendedPropertyResponse extends Omit<PropertyResponse, 'photos'> {
  type?: string;
  category?: string;
  isLeased: boolean;
  photos: string[] | null;
}

interface PropertyContextType {
  properties: ExtendedPropertyResponse[];
  filteredProperties: ExtendedPropertyResponse[];
  loading: boolean;
  error: string | null;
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
  setFilteredProperties: (properties: ExtendedPropertyResponse[]) => void;
  fetchProperties: () => Promise<void>;
}

const PropertyContext = createContext<PropertyContextType | undefined>(undefined);

export function PropertyProvider({ children }: { children: React.ReactNode }) {
  const initialFilters = {
    type: '',
    bedroom: null as number | null,
    category: '',
    search: ''
  };

  const [filters, setFilters] = useState(initialFilters);
  const [properties, setProperties] = useState<ExtendedPropertyResponse[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<ExtendedPropertyResponse[]>([]);
  const [types] = useState<string[]>(['House', 'Villa', 'Apartment', 'Condo']);
  const [categories] = useState<string[]>(['Luxury', 'Modern', 'Traditional', 'Contemporary']);
  const [bedrooms] = useState<number[]>([1, 2, 3, 4, 5]);

  const fetchProperties = async () => {
    try {
      const response = await apiService.landlord.getProperties();
      
      if (Array.isArray(response.data)) {
        setProperties(response.data as ExtendedPropertyResponse[]);
        setFilteredProperties(response.data as ExtendedPropertyResponse[]);
      } else if (response.data && typeof response.data === 'object' && 'properties' in response.data) {
        setProperties(response.data.properties as ExtendedPropertyResponse[]);
        setFilteredProperties(response.data.properties as ExtendedPropertyResponse[]);
      }
    } catch (error) {
      console.error('Error fetching properties:', error);
      // Set sample properties with correct type
      const sampleProperties: ExtendedPropertyResponse[] = [
        {
          id: '1',
          address: '123 Main St',
          price: 2500,
          bedrooms: 3,
          bathrooms: 2,
          photos: ['/sample-house.jpg'],
          isLeased: false,
          type: 'House',
          category: 'Modern',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          landlordId: 'sample-landlord-id'
        },
        // ... other sample properties with the same structure
      ];
      setProperties(sampleProperties);
      setFilteredProperties(sampleProperties);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  // Filter properties based on filters
  useEffect(() => {
    let result = [...properties];

    if (filters.type) {
      result = result.filter(property => property.type === filters.type);
    }

    if (filters.bedroom) {
      result = result.filter(property => property.bedrooms === filters.bedroom);
    }

    if (filters.category) {
      result = result.filter(property => property.category === filters.category);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(property =>
        property.address.toLowerCase().includes(searchLower)
      );
    }

    setFilteredProperties(result);
  }, [filters, properties]);

  return (
    <PropertyContext.Provider value={{
      properties,
      filteredProperties,
      loading: false,
      error: null,
      types,
      categories,
      bedrooms,
      filters,
      setFilters,
      setFilteredProperties,
      fetchProperties
    }}>
      {children}
    </PropertyContext.Provider>
  );
}

export function useProperties() {
  const context = useContext(PropertyContext);
  if (context === undefined) {
    throw new Error('useProperties must be used within a PropertyProvider');
  }
  return context;
} 