import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,\n  experimental: { serverActions: { bodySizeLimit: "6mb" } },
};

export default nextConfig;
