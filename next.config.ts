import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Some Indian ISPs block *.supabase.co, so the browser talks to Supabase
  // through this app's own domain (/sb/...) instead. See src/lib/supabase/client.ts.
  // The reading brief was retired; old links land on the game's dashboard.
  async redirects() {
    return [
      { source: "/brief/:path*", destination: "/", permanent: false },
      { source: "/login", destination: "/", permanent: false },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/sb/:path*",
        destination: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/:path*`,
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
