import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old URLs from earlier versions of the site. alro.one sells websites; Alro Brain lives at /brain for now.
  async redirects() {
    return [
      { source: "/v5/:path*", destination: "/:path*", permanent: false },
      { source: "/v6", destination: "/", permanent: false },
      { source: "/websites", destination: "/services", permanent: true },
      { source: "/digital-experiences", destination: "/", permanent: true },
      { source: "/company-brain", destination: "/brain", permanent: true },
      { source: "/intelligent-systems", destination: "/brain", permanent: true },
      { source: "/company-intelligence", destination: "/brain", permanent: true },
      { source: "/studio", destination: "/", permanent: true },
      { source: "/about", destination: "/", permanent: true },
    ];
  },
  // two root layouts (the websites site and Alro Brain), so the 404 page brings its own <html>
  experimental: { globalNotFound: true },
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
