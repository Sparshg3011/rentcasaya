import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ClientLayout from '@/components/ClientLayout';
import { Suspense } from 'react';
import { RecoveryHandler } from '@/components/RecoveryHandler';
import { Providers } from '@/components/Providers';
import Script from 'next/script';
import { GA_MEASUREMENT_ID } from '@/lib/gtag';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CasaYa',
  description: 'Find your perfect home',
  icons: {
    icon: [
      { url: '/logo-casaya.png', sizes: '16x16', type: 'image/png' },
      { url: '/logo-casaya.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/logo-casaya.png' },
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
      <head>
        <Script
          strategy="afterInteractive"
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        />
        <Script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}');
            `,
          }}
        />
      </head>
      <body className={inter.className}>
        <RecoveryHandler />
        <Suspense fallback={<div>Loading...</div>}>
          <ClientLayout>
            <Providers>
              <div className="min-h-screen bg-white">
                <Navbar />
                {children}
                <Footer />
              </div>
            </Providers>
          </ClientLayout>
        </Suspense>
      </body>
    </html>
  );
}