/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'manyzxfbauebqzjmfkti.supabase.co',
      },
    ],
  },
  experimental: {
    esmExternals: 'loose',
  },
  webpack: (config, { dir }) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': dir + '/src',
    };
    return config;
  },
};

export default nextConfig;