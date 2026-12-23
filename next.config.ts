import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  // Emit a self-contained server bundle so the Docker runtime image stays small.
  output: "standalone",
  experimental: {
    // app/global-not-found.tsx answers unknown URLs (the app has two root layouts).
    globalNotFound: true,
  },
  // Markdown in src/content is read from disk at runtime (guides and legal pages); make sure the
  // standalone output carries it.
  outputFileTracingIncludes: {
    "/**": ["./src/content/**/*.md"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pausalni-prihodi.com",
      },
      {
        protocol: "https",
        hostname: "app.pausalni-prihodi.com",
      },
    ],
  },
};

export default withPayload(nextConfig);
