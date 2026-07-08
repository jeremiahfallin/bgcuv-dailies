import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  turbopack: {
    // Pin the workspace root so a stray lockfile in a parent directory
    // doesn't get picked up as the project root.
    root: __dirname,
  },
  async redirects() {
    return [
      // The games hub moved to the home page; individual games remain under /games/*.
      { source: '/games', destination: '/', permanent: true },
      // The feedback form showcase was removed when the site became games-only.
      { source: '/feedback', destination: '/', permanent: true },
      // ChampNerdle was replaced by LoL Connections.
      { source: '/games/champnerdle', destination: '/games/lolconnections', permanent: true },
    ];
  },
};

export default nextConfig;
