import type { NextConfig } from "next";


const nextConfig: NextConfig = {
  // Public draft recipient, never derived from authentication settings.
  env: { NEXT_PUBLIC_CONTACT_RECIPIENT: process.env.BHAKTI_STAGING_BUILD === "1" ? "draft@example.invalid" : "bhaktiyogf@gmail.com" },
  experimental: { 
    serverActions: { bodySizeLimit: '6mb' },
  },
  // Exclude Sharp from server bundle tracing for Cloudflare Workers
  outputFileTracingExcludes: {
    '*': ['node_modules/sharp/**/*'],
  },
  // No Images binding: serve static assets and immutable uploads directly.
  images: { loader: "custom", loaderFile: "./pages-image-loader.ts", deviceSizes: [480, 800, 1600] },
  async headers() {
    return [
      { source: "/:path*", headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
      ] },
      ...["/admin/:path*", "/login", "/api/admin/session"].map(source => ({
        source, headers: [{key:"Cache-Control", value:"private, no-store"}],
      })),
    ];
  },
};

export default nextConfig;
