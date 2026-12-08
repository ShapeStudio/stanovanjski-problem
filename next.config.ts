import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The per-bank pages live under /stanovanjski-kredit/<bank>; the overview is the comparison page.
      { source: "/stanovanjski-kredit", destination: "/primerjava-stanovanjskih-kreditov", permanent: false },
    ];
  },
};

export default nextConfig;
