import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { PropertyProvider } from '@/context/PropertyContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import ClientLayout from '@/components/ClientLayout';
import { Suspense } from 'react';
import { RecoveryHandler } from '@/components/RecoveryHandler';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CasaYa',
  description: 'Find your perfect home',
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png' },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <RecoveryHandler />
        <Suspense fallback={<div>Loading...</div>}>
          <ClientLayout>
            <div className="min-h-screen bg-white">
              <PropertyProvider>
                <FavoritesProvider>
                  <Navbar />
                  {children}
                  <Footer />
                </FavoritesProvider>
              </PropertyProvider>
            </div>
          </ClientLayout>
        </Suspense>
      </body>
    </html>
  );
}