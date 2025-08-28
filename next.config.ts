import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true, // ✅ ignore ESLint errors during production build
  },

  images: {
  remotePatterns: [
  {
    protocol: "http",
    hostname: "43.217.93.139", // server IP or domain
    port: "1337", // or omit if standard ports
    pathname: "/uploads/**",
  },
  
],
  },

};

export default nextConfig;
