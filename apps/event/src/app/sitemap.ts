import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return ["/", "/privacy"].map((p) => ({ url: new URL(p, base).toString(), changeFrequency: "weekly", priority: p === "/" ? 1 : 0.3 }));
}
