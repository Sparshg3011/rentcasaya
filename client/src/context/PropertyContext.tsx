'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import apiService from '@/lib/api';
import type { PropertyResponse } from '@/lib/api';

interface PropertyContextType {
  properties: PropertyResponse[];
  filteredProperties: PropertyResponse[];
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
  setFilteredProperties: (properties: PropertyResponse[]) => void;
  fetchProperties: () => Promise<void>;
}

type PropertyApiResponse = {
  data: PropertyResponse[] | { properties: PropertyResponse[] };
};

const PropertyContext = createContext<PropertyContextType | undefined>(undefined);

export function PropertyProvider({ children }: { children: React.ReactNode }) {
  const initialFilters = {
    type: '',
    bedroom: null,
    category: '',
    search: ''
  };

  const [filters, setFilters] = useState(initialFilters);
  const [properties, setProperties] = useState<PropertyResponse[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<PropertyResponse[]>([]);
  const [types] = useState<string[]>(['House', 'Villa', 'Apartment', 'Condo']);
  const [categories] = useState<string[]>(['Luxury', 'Modern', 'Traditional', 'Contemporary']);
  const [bedrooms] = useState<number[]>([1, 2, 3, 4, 5]);

  // Fetch properties from API
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
        console.log('Fetching properties from:', apiUrl);
        
        const response = await apiService.get<PropertyApiResponse>(`${apiUrl}/api/properties`);
        console.log('Properties response:', response.data);
        
        if (Array.isArray(response.data)) {
          setProperties(response.data);
          setFilteredProperties(response.data);
        } else if (response.data && typeof response.data === 'object' && 'properties' in response.data) {
          setProperties(response.data.properties);
          setFilteredProperties(response.data.properties);
        } else {
          setProperties([]);
          setFilteredProperties([]);
        }
      } catch (error) {
        console.error('Error fetching properties:', error);
        // Set some sample properties for development
        const sampleProperties = [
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
          },
          {
            id: '2',
            address: '456 Park Ave',
            price: 3200,
            bedrooms: 4,
            bathrooms: 3,
            photos: ['/sample-house.jpg'],
            isLeased: false,
            type: 'Villa',
            category: 'Luxury',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: '3',
            address: '789 Ocean View',
            price: 1800,
            bedrooms: 2,
            bathrooms: 1,
            photos: ['/sample-house.jpg'],
            isLeased: false,
            type: 'Apartment',
            category: 'Modern',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: '4',
            address: '321 Forest Lane',
            price: 4500,
            bedrooms: 5,
            bathrooms: 4,
            photos: ['/sample-house.jpg'],
            isLeased: false,
            type: 'House',
            category: 'Traditional',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }
        ];
        setProperties(sampleProperties);
        setFilteredProperties(sampleProperties);
      }
    };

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
      fetchProperties: async () => {
        // Implementation of fetchProperties
        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
          const response = await apiService.landlord.getProperties();
          if (Array.isArray(response.data)) {
            setProperties(response.data);
            setFilteredProperties(response.data);
          } else if (response.data && typeof response.data === 'object' && 'properties' in response.data) {
            setProperties(response.data.properties);
            setFilteredProperties(response.data.properties);
          }
        } catch (error) {
          console.error('Error fetching properties:', error);
        }
      }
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