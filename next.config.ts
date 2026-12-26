import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  // Pages of the Alro Brain site that alro.one served before this one, and of older versions. Temporary, in case Brain comes back.
  async redirects() {
    const to = (destination: string, ...from: string[]) => from.map((source) => ({ source, destination, permanent: false }));
    return [
      ...to("/", "/security", "/terms", "/brain", "/company-brain", "/company-intelligence", "/intelligent-systems", "/digital-experiences", "/studio", "/about"),
      ...to("/#contact", "/contact"),
      ...to("/teardown", "/audit"),
      ...to("/#services", "/services", "/websites"),
      ...to("/#work", "/work", "/work/peakform"),
    ];
  },
};

export default nextConfig;
