import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [{
      protocol: "https",
      hostname: "assets.nebius.com",
      pathname: "/assets/2b8927be-84d8-4dd7-874a-6314460237b6/Finland%20DC%208.jpg",
      search: "?cache-buster=2025-07-18T18%3A08%3A58.501Z",
    }],
  },
  async headers() {
    return [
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
