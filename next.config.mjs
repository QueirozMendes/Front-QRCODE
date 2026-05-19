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
  experimental: {
    instrumentationHook: true,
    serverComponentsExternalPackages: [
      '@whiskeysockets/baileys',
      'ws',
      'bufferutil',
      'utf-8-validate',
      'noise-handshake',
      'libsignal',
    ],
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.resolve.alias['bufferutil'] = false
      config.resolve.alias['utf-8-validate'] = false
    }
    return config
  },
}

export default nextConfig
