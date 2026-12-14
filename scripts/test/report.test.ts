import { describe, expect, it } from "vitest";
import { SITES, coverCaption, evaluateReport, screenshotFiles, type LhSummary } from "../lib/report";

const summary = (scores: Partial<Record<string, number>>, fingerprint = "abc"): LhSummary => ({
  site: "dental",
  generatedAt: "2026-12-14T10:00:00.000Z",
  fingerprint,
  dirty: false,
  pages: {
    "/": { performance: 0.99, accessibility: 1, "best-practices": 1, seo: 1, ...scores, lcp: 1800, cls: 0, tbt: 40 },
    "/privacy": { performance: 1, accessibility: 1, "best-practices": 1, seo: 1, lcp: 900, cls: 0, tbt: 0 },
  },
});

describe("ART-01 screenshot names", () => {
  it("produces 4 files per site, 12 in total", () => {
    expect(screenshotFiles("dental")).toEqual([
      "dental-1440.png",
      "dental-1440-full.png",
      "dental-390.png",
      "dental-390-full.png",
    ]);
    expect(SITES.flatMap((s) => screenshotFiles(s.id))).toHaveLength(12);
  });
});

describe("ART-03 cover gate", () => {
  it("uses the lowest of the four home-page categories", () => {
    const r = evaluateReport(summary({ performance: 0.97, seo: 0.98 }), "abc");
    expect(r).toEqual({ ok: true, score: 97 });
  });

  it("refuses when the report is missing", () => {
    const r = evaluateReport(undefined, "abc");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toMatch(/no lighthouse report/i);
  });

  it("refuses when the code changed after the report", () => {
    const r = evaluateReport(summary({}, "old"), "new");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toMatch(/older than the code/i);
  });

  it("refuses when the report was taken on uncommitted code", () => {
    const r = evaluateReport({ ...summary({}), dirty: true }, "abc");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toMatch(/uncommitted/i);
  });

  it("refuses and names the category when any is below 95", () => {
    const r = evaluateReport(summary({ accessibility: 0.94 }), "abc");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toMatch(/accessibility.*94/i);
  });

  it("checks /privacy too", () => {
    const s = summary({});
    s.pages["/privacy"]!.seo = 0.9;
    const r = evaluateReport(s, "abc");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toMatch(/\/privacy.*seo.*90/i);
  });
});

describe("ART-02 cover caption", () => {
  it.each([
    ["dental", "Dental clinic landing · booking form → Telegram · Lighthouse 98"],
    ["saas", "SaaS landing · pricing toggle + demo form → Telegram · Lighthouse 98"],
    ["event", "Online course landing · live countdown + registration → Telegram · Lighthouse 98"],
  ] as const)("%s", (id, caption) => {
    expect(coverCaption(id, 98)).toBe(caption);
  });
});
