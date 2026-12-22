/** @type {import('next').NextConfig} */
// CMS media is same-origin (/media/… served from the local volume) — no
// remotePatterns needed for it. Patterns below cover seed/stock placeholders only.
const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'cdn.pixabay.com' },
      { protocol: 'https', hostname: 'images.pexels.com' },
    ],
  },
};

export default nextConfig;
