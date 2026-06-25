import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Optimize imports — only bundle icons/components that are actually used.
  // This alone can cut bundle size by 30-50% for lucide-react and recharts.
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts", "@radix-ui/react-select"],
  },

  // Strip all console.log/warn from production builds (keep console.error).
  compiler: {
    removeConsole: process.env.NODE_ENV === "production"
      ? { exclude: ["error"] }
      : false,
  },

  // Serve images in modern formats (WebP / AVIF) for smaller file sizes.
  images: {
    formats: ["image/avif", "image/webp"],
  },

  // Turbopack configuration (dev server only).
  turbopack: {
    // Explicitly set root to THIS project folder, not the parent D:\Porto.
    // This prevents Turbopack from watching the entire parent directory,
    // which reduces RAM usage significantly on Windows.
    root: __dirname,
  },
}

export default nextConfig
