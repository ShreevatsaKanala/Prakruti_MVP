import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
const backendUrl = (process.env.BACKEND_URL ?? (isDev ? "http://localhost:8000" : "")).replace(/\/$/, "");

const nextConfig: NextConfig = {
  allowedDevOrigins: ["172.20.10.3"],
  async rewrites() {
    if (!backendUrl) {
      return [];
    }
    return [
      { source: "/api/:path*", destination: `${backendUrl}/api/:path*` },
      { source: "/health", destination: `${backendUrl}/health` },
    ];
  },
};

export default nextConfig;
