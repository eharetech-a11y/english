import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Content JSON is read from disk at build/revalidate time; make sure it is traced into the server bundle.
  outputFileTracingIncludes: {
    "/*": ["./content/**/*.json"],
    "/**": ["./content/**/*.json"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Microphone is needed for record-and-compare (same origin only).
          { key: "Permissions-Policy", value: "microphone=(self), camera=()" },
        ],
      },
      {
        // The service worker itself must never be cached by the browser/CDN.
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        // Pre-recorded lesson audio and images are versioned by file name: cache for a year.
        source: "/(audio|images)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
