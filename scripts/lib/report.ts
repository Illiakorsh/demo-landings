export const SITES = [
  { id: "dental", port: 3101, name: "Hollowmere Dental Studio", niche: "Dental clinic landing", feature: "booking form → Telegram" },
  { id: "saas", port: 3102, name: "Tracelane", niche: "SaaS landing", feature: "pricing toggle + demo form → Telegram" },
  { id: "event", port: 3103, name: "Shipwright Sprint", niche: "Online course landing", feature: "live countdown + registration → Telegram" },
] as const;

export type SiteId = (typeof SITES)[number]["id"];
export const CATEGORIES = ["performance", "accessibility", "best-practices", "seo"] as const;
export const MIN_SCORE = 0.95;
export const LH_PAGES = ["/", "/privacy"] as const;

export type PageScores = Record<(typeof CATEGORIES)[number], number> & { lcp: number; cls: number; tbt: number };

export interface LhSummary {
  site: SiteId;
  generatedAt: string;
  /** git tree hashes of apps/<site> + packages at report time. */
  fingerprint: string;
  /** true when the working tree had uncommitted changes in those paths. */
  dirty: boolean;
  pages: Record<string, PageScores>;
}

export const site = (id: SiteId) => SITES.find((s) => s.id === id)!;

export function screenshotFiles(id: SiteId): string[] {
  return [`${id}-1440.png`, `${id}-1440-full.png`, `${id}-390.png`, `${id}-390-full.png`];
}

export function coverCaption(id: SiteId, score: number): string {
  const s = site(id);
  return `${s.niche} · ${s.feature} · Lighthouse ${score}`;
}

export type Verdict = { ok: true; score: number } | { ok: false; reason: string };

export function evaluateReport(summary: LhSummary | undefined, currentFingerprint: string): Verdict {
  if (!summary) return { ok: false, reason: "No Lighthouse report found. Run `pnpm test:lh` first." };
  if (summary.dirty) return { ok: false, reason: "The Lighthouse report was taken on uncommitted code. Commit, then run `pnpm test:lh`." };
  if (summary.fingerprint !== currentFingerprint) {
    return { ok: false, reason: "The Lighthouse report is older than the code. Run `pnpm test:lh` again." };
  }
  const low: string[] = [];
  for (const path of LH_PAGES) {
    const page = summary.pages[path];
    if (!page) return { ok: false, reason: `The Lighthouse report has no results for ${path}.` };
    for (const c of CATEGORIES) {
      if (page[c] < MIN_SCORE) low.push(`${path} ${c} ${Math.round(page[c] * 100)}`);
    }
  }
  if (low.length) return { ok: false, reason: `Below 95: ${low.join(", ")}.` };
  const home = summary.pages["/"]!;
  return { ok: true, score: Math.round(Math.min(...CATEGORIES.map((c) => home[c])) * 100) };
}
