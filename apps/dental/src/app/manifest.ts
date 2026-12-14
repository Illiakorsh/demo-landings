import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name} — Demo`,
    short_name: "Hollowmere",
    description: SITE.description,
    start_url: "/",
    display: "browser",
    background_color: "#F3EADB",
    theme_color: "#46594A",
  };
}
