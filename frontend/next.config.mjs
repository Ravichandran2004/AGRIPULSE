/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['localhost', '127.0.0.1'],
  async redirects() {
    return [
      { source: '/sign', destination: '/login', permanent: false },
      { source: '/signin', destination: '/login', permanent: false },
      { source: '/signup', destination: '/login', permanent: false },
    ];
  },
};

export default nextConfig;
