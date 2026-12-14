export const SITE_IDS = ["dental", "saas", "event"] as const;
export type SiteId = (typeof SITE_IDS)[number];

export const SITES: Record<SiteId, { prefix: string; name: string }> = {
  dental: { prefix: "[Dental]", name: "Hollowmere Dental Studio" },
  saas: { prefix: "[SaaS]", name: "Tracelane" },
  event: { prefix: "[Event]", name: "Shipwright Sprint" },
};

export function isSiteId(value: unknown): value is SiteId {
  return typeof value === "string" && (SITE_IDS as readonly string[]).includes(value);
}
