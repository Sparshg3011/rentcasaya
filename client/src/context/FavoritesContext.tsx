'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import apiService from '@/lib/api';
import { useRouter } from 'next/navigation';

interface Favorite {
  id: string;
  createdAt: string;
  property: {
    id: string;
    address: string;
    price: number;
    photos: string[];
    bedrooms: number;
    bathrooms: number;
    landlord: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
    };
  };
}

interface FavoritesResponse {
  favorites: Favorite[];
}

interface FavoritesContextType {
  favorites: string[];
  addToFavorites: (propertyId: string) => Promise<void>;
  removeFromFavorites: (propertyId: string) => Promise<void>;
  isPropertyFavorited: (propertyId: string) => boolean;
  loading: boolean;
  error: string | null;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Fetch favorites on mount
  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const token = localStorage.getItem('token');
        const userMode = localStorage.getItem('userMode');
        
        // Only fetch favorites if user is logged in as tenant
        if (token && userMode === 'tenant') {
          setLoading(true);
          const response = await apiService.properties.getFavorites();
          const data = response.data as { favorites: Favorite[] };
          if (data?.favorites) {
            setFavorites(data.favorites.map(fav => fav.property.id));
          }
        }
      } catch (err) {
        console.error('Error fetching favorites:', err);
        setError('Failed to load favorites');
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, []);

  const addToFavorites = async (propertyId: string) => {
    try {
      const token = localStorage.getItem('token');
      const userMode = localStorage.getItem('userMode');

      if (!token) {
        router.push('/login');
        return;
      }

      if (userMode !== 'tenant') {
        setError('Only tenants can add properties to favorites');
        return;
      }

      setLoading(true);
      await apiService.properties.addToFavorites(propertyId);
      setFavorites(prev => [...prev, propertyId]);
    } catch (err) {
      console.error('Error adding to favorites:', err);
      setError('Failed to add to favorites');
    } finally {
      setLoading(false);
    }
  };

  const removeFromFavorites = async (propertyId: string) => {
    try {
      const token = localStorage.getItem('token');
      const userMode = localStorage.getItem('userMode');

      if (!token) {
        router.push('/login');
        return;
      }

      if (userMode !== 'tenant') {
        setError('Only tenants can remove properties from favorites');
        return;
      }

      setLoading(true);
      await apiService.properties.removeFromFavorites(propertyId);
      setFavorites(prev => prev.filter(id => id !== propertyId));
    } catch (err) {
      console.error('Error removing from favorites:', err);
      setError('Failed to remove from favorites');
    } finally {
      setLoading(false);
    }
  };

  const isPropertyFavorited = (propertyId: string) => {
    return favorites.includes(propertyId);
  };

  return (
    <FavoritesContext.Provider value={{
      favorites,
      addToFavorites,
      removeFromFavorites,
      isPropertyFavorited,
      loading,
      error
    }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
} 