import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old URLs from the previous site → new sitemap
  // alro.one sells one product now. Old pages go home or to the audit.
  async redirects() {
    return [
      { source: "/websites", destination: "/", permanent: true },
      { source: "/digital-experiences", destination: "/", permanent: true },
      { source: "/company-brain", destination: "/", permanent: true },
      { source: "/intelligent-systems", destination: "/", permanent: true },
      { source: "/company-intelligence", destination: "/", permanent: true },
      { source: "/studio", destination: "/", permanent: true },
      { source: "/about", destination: "/", permanent: true },
      { source: "/work", destination: "/", permanent: true },
      { source: "/contact", destination: "/audit", permanent: true },
    ];
  },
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
