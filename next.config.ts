import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const isDev = process.env.NODE_ENV === "development";

// Headers for every response.
const baseHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "accelerometer=(), autoplay=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), " +
      "magnetometer=(), microphone=(), payment=(), usb=(), browsing-topics=()",
  },
  { key: "X-Frame-Options", value: "DENY" },
];

// Content-Security-Policy for the public pages. A static policy, not a nonce: a nonce changes on
// every request, which forces every page to render per request (no ISR cache, a database read per
// visit). Next's App Router writes its hydration data as inline scripts, so script-src needs
// 'unsafe-inline'; what the policy does enforce is that scripts, styles, fonts, frames, form
// targets and connections can only come from this origin, and nothing may frame the site.
// JSON-LD blocks are data, not scripts, and are not affected.
const publicCsp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://pausalni-prihodi.com https://app.pausalni-prihodi.com",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "manifest-src 'self'",
].join("; ");

// Payload's admin and API: only the directives that cannot break the admin (it relies on inline
// scripts and styles, blob: previews and its own fetches).
const adminCsp = "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'";

const nextConfig: NextConfig = {
  // Emit a self-contained server bundle so the Docker runtime image stays small.
  output: "standalone",
  poweredByHeader: false,
  experimental: {
    // app/global-not-found.tsx answers unknown URLs (the app has two root layouts).
    globalNotFound: true,
  },
  // Markdown in src/content is read from disk at runtime (guides and legal pages); make sure the
  // standalone output carries it.
  outputFileTracingIncludes: {
    "/**": ["./src/content/**/*.md", "./src/assets/fonts/*.ttf"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "pausalni-prihodi.com" },
      { protocol: "https", hostname: "app.pausalni-prihodi.com" },
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: baseHeaders },
      {
        source: "/((?!admin|api).*)",
        headers: [{ key: "Content-Security-Policy", value: publicCsp }],
      },
      { source: "/admin/:path*", headers: [{ key: "Content-Security-Policy", value: adminCsp }] },
      { source: "/api/:path*", headers: [{ key: "Content-Security-Policy", value: adminCsp }] },
    ];
  },
};

export default withPayload(nextConfig);
