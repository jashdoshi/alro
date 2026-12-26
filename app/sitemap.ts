import type { MetadataRoute } from "next";
import { BASE, site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: BASE, changeFrequency: "weekly", priority: 1 },
    ...site.projects.map((p) => ({ url: `${BASE}/work/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${BASE}/teardown`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
