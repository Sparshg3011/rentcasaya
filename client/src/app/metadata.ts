export const defaultMetadata = {
  title: {
    default: 'RentCasaYa - Smart Property Rental Platform',
    template: '%s | RentCasaYa'
  },
  description: 'RentCasaYa is a modern property rental platform connecting tenants and landlords. Find your perfect home or list your property with AI-powered matching and secure digital contracts.',
  keywords: [
    'property rental',
    'real estate',
    'apartment search',
    'house rental',
    'tenant screening',
    'landlord tools',
    'rental application',
    'property management',
    'AI rental matching',
    'digital lease contracts'
  ],
  authors: [{ name: 'RentCasaYa Team' }],
  creator: 'RentCasaYa',
  publisher: 'RentCasaYa',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_CA',
    url: 'https://rentcasaya.com',
    siteName: 'RentCasaYa',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'RentCasaYa - Smart Property Rental Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RentCasaYa - Smart Property Rental Platform',
    description: 'Find your perfect home or list your property with AI-powered matching and secure digital contracts.',
    images: ['/twitter-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
  },
};

export const generateMetadata = (
  title?: string,
  description?: string,
  imageUrl?: string
) => {
  return {
    ...defaultMetadata,
    ...(title && {
      title,
      openGraph: {
        ...defaultMetadata.openGraph,
        title,
      },
      twitter: {
        ...defaultMetadata.twitter,
        title,
      },
    }),
    ...(description && {
      description,
      openGraph: {
        ...defaultMetadata.openGraph,
        description,
      },
      twitter: {
        ...defaultMetadata.twitter,
        description,
      },
    }),
    ...(imageUrl && {
      openGraph: {
        ...defaultMetadata.openGraph,
        images: [
          {
            url: imageUrl,
            width: 1200,
            height: 630,
            alt: title || defaultMetadata.title.default,
          },
        ],
      },
      twitter: {
        ...defaultMetadata.twitter,
        images: [imageUrl],
      },
    }),
  };
}; 