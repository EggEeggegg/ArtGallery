import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        // Local dev backend static files
        protocol: "http",
        hostname: "localhost",
        port: "8080",
        pathname: "/static/**",
      },
      {
        // Cloudflare R2 public bucket URL
        protocol: "https",
        hostname: "**.r2.dev",
      },
      {
        // Custom domain for R2 (if configured)
        protocol: "https",
        hostname: "**.cloudflarestorage.com",
      },
    ],
  },
}

export default nextConfig
