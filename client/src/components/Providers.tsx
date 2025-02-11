'use client';

import { PropertyProvider } from '@/context/PropertyContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { ToastProvider } from '@/components/ui/toast';
import usePageTracking from '@/hooks/usePageTracking';

export function Providers({ children }: { children: React.ReactNode }) {
  // Initialize page tracking
  usePageTracking();

  return (
    <ToastProvider>
      <PropertyProvider>
        <FavoritesProvider>
          {children}
        </FavoritesProvider>
      </PropertyProvider>
    </ToastProvider>
  );
} 