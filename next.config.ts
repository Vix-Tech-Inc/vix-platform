import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Image optimization
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
      },
    ],
  },

  // Security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(self), geolocation=(self)',
          },
        ],
      },
    ];
  },

  // Redirects
  async redirects() {
    return [
      {
        source: '/services',
        destination: '/solutions',
        permanent: true,
      },
    ];
  },

  // Compress output
  compress: true,
  poweredByHeader: false,
};

export default nextConfig;


// import type { NextConfig } from 'next';
// import bundleAnalyzer from '@next/bundle-analyzer';

// const withBundleAnalyzer = bundleAnalyzer({
//   enabled: process.env.ANALYZE === 'true',
// });

// const nextConfig: NextConfig = {
//   experimental: {
//     turbopackFileSystemCacheForDev: true,
//   },
//   webpack: (config) => {
//     config.cache = {
//       type: 'filesystem',
//     };
//     return config;
//   },
// };

// export default withBundleAnalyzer(nextConfig);

