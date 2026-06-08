/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // El paquete @canguro/shared se publica como TS sin compilar (workspace);
  // Next debe transpilarlo en el build.
  transpilePackages: ['@canguro/shared'],
  images: {
    // Avatares servidos desde MinIO/S3 o un CDN externo.
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
};

module.exports = nextConfig;
