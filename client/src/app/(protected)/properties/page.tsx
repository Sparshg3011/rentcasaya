'use client';

import SearchBar from '@/components/SearchBar';
import Properties from '@/components/Properties';
import { PropertyProvider } from '@/context/PropertyContext';

export default function PropertiesPage() {
  return (
    <PropertyProvider>
      <main className="pt-8">
        <SearchBar />
        <Properties />
      </main>
    </PropertyProvider>
  );
} 