import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [{ url: new URL("/", base).toString() }, { url: new URL("/privacy", base).toString() }];
}
