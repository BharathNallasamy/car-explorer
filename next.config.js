const isGhPages = process.env.GITHUB_PAGES === 'true';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: isGhPages ? '/car-explorer' : '',
  env: {
    NEXT_PUBLIC_BASE_PATH: isGhPages ? '/car-explorer' : '',
  },
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
};

module.exports = nextConfig;
