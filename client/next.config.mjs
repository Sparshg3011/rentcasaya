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
};

export default nextConfig;