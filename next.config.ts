import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  experimental: { proxyClientMaxBodySize: "40mb" }
};
export default config;
