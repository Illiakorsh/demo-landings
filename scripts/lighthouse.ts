/**
 * pnpm test:lh [site...]
 * Lighthouse (mobile, default simulated throttling) on / and /privacy, 5 runs each, one after another;
 * the median run by performance score is reported and asserted (Q-02).
 * Chromium comes from Playwright and is driven over CDP, so WSL never falls back to Windows Chrome.
 * Writes reports/lighthouse/<site>.json (read by covers and README).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium } from "@playwright/test";
import lighthouse from "lighthouse";
import { fingerprint } from "./lib/git.ts";
import { CATEGORIES, LH_PAGES, MIN_SCORE, SITES, type LhSummary, type PageScores, type SiteId } from "./lib/report.ts";
import { isolatedEnv, startApp } from "./lib/serve.ts";

const RUNS = 5;
const LIMITS = { lcp: 2500, cls: 0.1, tbt: 200 };
const root = resolve(import.meta.dirname, "..");
const wanted = process.argv.slice(2);
const sites = SITES.filter((s) => wanted.length === 0 || wanted.includes(s.id));

async function audit(url: string, port: number): Promise<PageScores> {
  const runs: PageScores[] = [];
  for (let i = 0; i < RUNS; i++) {
    const result = await lighthouse(url, { port, output: "json", logLevel: "error" });
    if (!result) throw new Error(`no Lighthouse result for ${url}`);
    const { lhr } = result;
    if (lhr.runtimeError) throw new Error(`${url}: ${lhr.runtimeError.message}`);
    const score = (c: string) => lhr.categories[c]?.score ?? 0;
    const num = (a: string) => lhr.audits[a]?.numericValue ?? Number.POSITIVE_INFINITY;
    runs.push({
      performance: score("performance"),
      accessibility: score("accessibility"),
      "best-practices": score("best-practices"),
      seo: score("seo"),
      lcp: Math.round(num("largest-contentful-paint")),
      cls: Number(num("cumulative-layout-shift").toFixed(3)),
      tbt: Math.round(num("total-blocking-time")),
    });
  }
  console.log(
    `  runs ${new URL(url).pathname}: performance ${runs.map((r) => Math.round(r.performance * 100)).join(", ")}` +
      ` · LCP ${runs.map((r) => r.lcp).join(", ")} ms · TBT ${runs.map((r) => r.tbt).join(", ")} ms`,
  );
  runs.sort((a, b) => a.performance - b.performance || b.lcp - a.lcp);
  return runs[Math.floor(RUNS / 2)]!;
}

function failures(path: string, p: PageScores): string[] {
  const out = CATEGORIES.filter((c) => p[c] < MIN_SCORE).map((c) => `${path} ${c} ${Math.round(p[c] * 100)}`);
  if (p.lcp > LIMITS.lcp) out.push(`${path} LCP ${p.lcp} ms`);
  if (p.cls > LIMITS.cls) out.push(`${path} CLS ${p.cls}`);
  if (p.tbt > LIMITS.tbt) out.push(`${path} TBT ${p.tbt} ms`);
  return out;
}

async function runSite(id: SiteId, appPort: number, cdpPort: number): Promise<boolean> {
  const stopApp = await startApp(join(root, "apps", id), appPort, isolatedEnv());
  const browser = await chromium.launch({ args: [`--remote-debugging-port=${cdpPort}`] });
  const pages: Record<string, PageScores> = {};
  const problems: string[] = [];
  try {
    for (const path of LH_PAGES) {
      const p = await audit(`http://localhost:${appPort}${path}`, cdpPort);
      pages[path] = p;
      problems.push(...failures(path, p));
      const scores = CATEGORIES.map((c) => `${c} ${Math.round(p[c] * 100)}`).join(" · ");
      console.log(`  ${id} ${path}: ${scores} · LCP ${p.lcp} ms · CLS ${p.cls} · TBT ${p.tbt} ms`);
    }
  } finally {
    await browser.close();
    stopApp();
  }
  const summary: LhSummary = { site: id, generatedAt: new Date().toISOString(), ...fingerprint(id), pages };
  mkdirSync(join(root, "reports", "lighthouse"), { recursive: true });
  writeFileSync(join(root, "reports", "lighthouse", `${id}.json`), JSON.stringify(summary, null, 2) + "\n");
  console.log(problems.length ? `✗ ${id}: ${problems.join(", ")}` : `✓ ${id}: all ≥ 95, metrics within limits`);
  return problems.length === 0;
}

let ok = true;
for (const s of sites) {
  try {
    // A fixed debugging port per site, so one site can be measured while another is measured elsewhere.
    ok = (await runSite(s.id, s.port, 9300 + SITES.indexOf(s))) && ok;
  } catch (err) {
    console.error(`✗ ${s.id}: ${err instanceof Error ? err.message : err}`);
    ok = false;
  }
}
process.exit(ok ? 0 : 1);
