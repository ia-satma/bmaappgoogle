/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // Set to true for stricter checks in development
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'raw.githubusercontent.com',
        port: '',
        pathname: '/ia-satma/pagina-congresobma/**',
      },
    ],
  },
};

module.exports = nextConfig;