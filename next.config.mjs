import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js"

const devOrigins = ['localhost', '127.0.0.1']

const nextConfig = {
  // Deployment on Hostinger VPS uses the standalone Node.js server.
  output: 'standalone',
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: devOrigins,
  serverExternalPackages: [
      '@whiskeysockets/baileys',
      'ws',
      'bufferutil',
      'utf-8-validate',
      'noise-handshake',
      'libsignal',
  ],
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.resolve.alias['bufferutil'] = false
      config.resolve.alias['utf-8-validate'] = false
    }
    return config
  },
}

export default (phase) => ({
  ...nextConfig,
  // Keep production builds from overwriting the running dev server's chunks.
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
})
