export const SITE = {
  id: "event",
  name: "Shipwright Sprint",
  description: "A 5-day online build intensive for developers: ship a real project with live sessions and code review.",
  port: 3103,
} as const;

/** Absolute base URL: production domain on Vercel, localhost otherwise (SEO-02). */
export function siteUrl(): URL {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return new URL(host ? `https://${host}` : `http://localhost:${SITE.port}`);
}
