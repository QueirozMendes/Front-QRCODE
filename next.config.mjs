/** @type {import('next').NextConfig} */
const devOrigins = ['localhost', '127.0.0.1']
if (process.env.REPLIT_DEV_DOMAIN) {
  devOrigins.push(process.env.REPLIT_DEV_DOMAIN)
}

const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: devOrigins,
  swcMinify: true,
}

export default nextConfig
