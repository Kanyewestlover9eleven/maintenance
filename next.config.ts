import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true, // ✅ ignore ESLint errors during production build
  },

  images: {
    domains: ["https://strapi.dayakchambers.org"],
  },
};

export default nextConfig;
