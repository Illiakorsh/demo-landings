export const SITE = {
  id: "saas",
  name: "Tracelane",
  description: "Product analytics for small teams: track events, see funnels and ship with confidence. Free plan, Team from $29/month.",
  port: 3102,
} as const;

/** Absolute base URL: production domain on Vercel, localhost otherwise (SEO-02). */
export function siteUrl(): URL {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return new URL(host ? `https://${host}` : `http://localhost:${SITE.port}`);
}
