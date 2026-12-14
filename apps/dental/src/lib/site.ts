export const SITE = {
  id: "dental",
  name: "Hollowmere Dental Studio",
  description: "A calm, unhurried dental studio in Port Ellery: check-ups, whitening, aligners and implants. Book a visit online.",
  port: 3101,
} as const;

/** Absolute base URL: production domain on Vercel, localhost otherwise (SEO-02). */
export function siteUrl(): URL {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return new URL(host ? `https://${host}` : `http://localhost:${SITE.port}`);
}
