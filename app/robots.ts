import type { MetadataRoute } from "next";
import { BASE } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/lab/" }, sitemap: `${BASE}/sitemap.xml` };
}
