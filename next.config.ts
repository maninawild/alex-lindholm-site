import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [{
      protocol: "https",
      hostname: "assets.nebius.com",
      pathname: "/assets/2b8927be-84d8-4dd7-874a-6314460237b6/Finland%20DC%208.jpg",
      search: "?cache-buster=2025-07-18T18%3A08%3A58.501Z",
    }],
  },
  async redirects() {
    // Keep previously shared links working in both languages.
    const pages = ["", "/ru"].map((prefix) => ({
      source: `${prefix}/events/dating-is-dead-locali-hub-inspirexchange`,
      destination: `${prefix}/events/dating-is-dead-localie-hub-inspirexchange`,
      permanent: true,
    }));
    return [
      ...pages,
      {
        source: "/media/trips/IMG_2678.jpeg",
        destination: "/media/trips/hoge-veluwe-bridge.webp",
        permanent: true,
      },
      {
        source: "/images/events/dating-is-dead-locali/cover.jpg",
        destination: "/images/events/dating-is-dead-localie/alex-localie-talk.webp",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Content-Type-Options", value: "nosniff" }],
      },
      {
        // Keep private routes on their stricter no-referrer and DENY policy.
        source: "/((?!private(?:/|$)).*)",
        headers: [
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // Limit framing, base changes and plugins without blocking static Next.js scripts.
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/private/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive, nosnippet, noimageindex",
          },
          {
            key: "Cache-Control",
            value: "private, no-store, max-age=0",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
