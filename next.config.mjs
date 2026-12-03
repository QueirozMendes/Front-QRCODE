import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js"

const nextConfig = {
  output: 'standalone',
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: false },
  images: { unoptimized: true },
  allowedDevOrigins: ['localhost', '127.0.0.1'],
  experimental: { cpus: 1 },
  serverExternalPackages: [
    '@whiskeysockets/baileys', 'ws', 'bufferutil',
    'utf-8-validate', 'noise-handshake', 'libsignal',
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
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
})
