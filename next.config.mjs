/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // O endereco do QR code abre direto no convite; os demais continuam no save the date
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/',
          has: [{ type: 'host', value: 'convite.yaraegustavo.online' }],
          destination: '/convite',
        },
      ],
    }
  },
}

export default nextConfig
