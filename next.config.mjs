/** @type {import('next').NextConfig} */
const devOrigins = []
if (process.env.REPLIT_DEV_DOMAIN) {
  devOrigins.push(`https://${process.env.REPLIT_DEV_DOMAIN}`)
  devOrigins.push(`http://${process.env.REPLIT_DEV_DOMAIN}`)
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
}

export default nextConfig
