/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static HTML export — the whole site is generated at build time.
  output: 'export',

  // Emits /work/index.html instead of /work.html, which is what Netlify serves best.
  trailingSlash: true,

  // No image optimisation server exists on static hosting. Images uploaded through
  // the CMS are stored as compressed WebP, so they are served as-is.
  images: {
    unoptimized: true,
  },

  reactStrictMode: true,
  poweredByHeader: false,
};

module.exports = nextConfig;
