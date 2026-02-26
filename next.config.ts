import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Removed env property - NEXT_PUBLIC_ variables are automatically available
  // The env property was causing issues by baking in undefined values at build time
  
  // Increase body size limit for file uploads (100MB)
  experimental: {
    serverActions: {
      bodySizeLimit: '100mb',
    },
  },
};

export default nextConfig;
