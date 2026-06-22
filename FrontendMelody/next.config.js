/** @type {import('next').NextConfig} */

// URL del backend (local en dev, Railway en prod)
const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL
  ? new URL(process.env.NEXT_PUBLIC_API_URL).origin
  : 'http://127.0.0.1:8000';

const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
  },
  images: {
    domains: ['localhost', 'img.youtube.com', 'i.ytimg.com'],
    remotePatterns: [
      { protocol: 'https', hostname: '*.up.railway.app' },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              // unsafe-eval: required by MediaPipe WASM; unsafe-inline: required by Next.js
              "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.youtube.com https://cdn.jsdelivr.net https://accounts.google.com https://apis.google.com",
              "worker-src 'self' blob:",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob: https://img.youtube.com https://i.ytimg.com https://*.googleusercontent.com https://*.up.railway.app",
              "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://accounts.google.com",
              "media-src 'self' blob:",
              // Permite tanto local como Railway en producción
              `connect-src 'self' http://127.0.0.1:8000 http://localhost:8000 ${BACKEND_URL} https://*.up.railway.app https://cdn.jsdelivr.net https://storage.googleapis.com https://accounts.google.com`,
            ].join('; '),
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;

