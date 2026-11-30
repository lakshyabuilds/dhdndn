/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export — the whole site is generated at build time.
  output: 'export',

  // Emits /work/index.html rather than /work.html.
  trailingSlash: true,

  // No image server on static hosting. The CMS stores compressed WebP, so
  // images are served as uploaded.
  images: {
    unoptimized: true,
  },

  reactStrictMode: true,
  poweredByHeader: false,
};

module.exports = nextConfig;
