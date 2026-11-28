import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep build workers and image-processing threads within shared-host limits.
  experimental: {
    cpus: 2,
    imgOptConcurrency: 1,
  },
};

export default nextConfig;
