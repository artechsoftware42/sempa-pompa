import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      fallback: [{
        source: "/:asset*/:file([^/]+[.](?:png|webp|jpe?g|mp4|webm|glb|svg|gif|exr|pdf|mov))",
        destination: "/api/site-media/:asset*/:file",
      }],
    };
  },
  // Keep build workers and image-processing threads within shared-host limits.
  experimental: {
    cpus: 2,
    imgOptConcurrency: 1,
  },
};

export default nextConfig;
