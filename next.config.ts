import type { NextConfig } from "next";

const pagesBuild = process.env.GITHUB_PAGES === "true";
const nextConfig: NextConfig = {
  experimental: { 
    serverActions: { bodySizeLimit: '6mb' },
  },
  // Exclude Sharp from server bundle tracing for Cloudflare Workers
  outputFileTracingExcludes: {
    '*': ['node_modules/sharp/**/*'],
  },
  ...(pagesBuild && {
    output: "export",
    trailingSlash: true,
    basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
    images: {
      loader: "custom",
      loaderFile: "./pages-image-loader.ts",
      deviceSizes: [480, 800, 1600],
    },
  }),
};

export default nextConfig;
