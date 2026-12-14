/**
 * pnpm covers [site...]
 * 1600×1200 portfolio cover: desktop + mobile screenshot, company name, caption with the real Lighthouse score.
 * Refuses (exit 1) when the report is missing, stale, from uncommitted code, or any category < 95 (ART-02, ART-03).
 * Colours and display font come from the site's CSS variables --color-bg, --color-fg, --color-accent, --font-display.
 */
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { captionColor } from "./lib/colors.ts";
import { fingerprint } from "./lib/git.ts";
import { SITES, coverCaption, evaluateReport, type LhSummary } from "./lib/report.ts";
import { isolatedEnv, startApp } from "./lib/serve.ts";

const root = resolve(import.meta.dirname, "..");
const shotsDir = join(root, "screenshots");
const wanted = process.argv.slice(2);
const sites = SITES.filter((s) => wanted.length === 0 || wanted.includes(s.id));

const dataUrl = (file: string) => `data:image/png;base64,${readFileSync(file).toString("base64")}`;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

let failed = false;
const browser = await chromium.launch();
for (const s of sites) {
  const reportFile = join(root, "reports", "lighthouse", `${s.id}.json`);
  const report = existsSync(reportFile) ? (JSON.parse(readFileSync(reportFile, "utf8")) as LhSummary) : undefined;
  const now = fingerprint(s.id);
  if (now.dirty) {
    failed = true;
    console.error(`✗ ${s.id}: cover not generated. apps/${s.id} or packages have uncommitted changes; commit and run \`pnpm test:lh\`.`);
    continue;
  }
  const verdict = evaluateReport(report, now.fingerprint);
  if (!verdict.ok) {
    failed = true;
    console.error(`✗ ${s.id}: cover not generated. ${verdict.reason}`);
    continue;
  }
  const desktop = join(shotsDir, `${s.id}-1440.png`);
  const mobile = join(shotsDir, `${s.id}-390.png`);
  if (!existsSync(desktop) || !existsSync(mobile)) {
    failed = true;
    console.error(`✗ ${s.id}: screenshots missing. Run \`pnpm screenshots ${s.id}\` first.`);
    continue;
  }

  const stop = await startApp(join(root, "apps", s.id), s.port, isolatedEnv());
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 1 });
    await page.goto(`http://localhost:${s.port}/`);
    await page.evaluate(() => document.fonts.ready);
    const caption = coverCaption(s.id, verdict.score);
    const [label, ...rest] = caption.split(" · ");
    const vars = await page.evaluate(() => {
      const css = getComputedStyle(document.documentElement);
      const v = (n: string, f: string) => css.getPropertyValue(n).trim() || f;
      const fg = v("--color-fg", "#1a1a1a");
      return { bg: v("--color-bg", "#f4f1ea"), fg, accent: v("--color-accent", fg), display: v("--font-display", "system-ui, sans-serif") };
    });
    // The label uses the brand accent only where it stays readable (yellow on white does not).
    const labelColor = captionColor(vars.accent, vars.fg, vars.bg);
    await page.evaluate(
      ({ name, label, rest, desktop, mobile, bg, fg, display, accent }) => {
        document.head.querySelectorAll("script").forEach((n) => n.remove());
        document.body.innerHTML = `
          <div style="position:fixed;inset:0;background:${bg};color:${fg};overflow:hidden;font-family:${display};">
            <div style="position:absolute;left:96px;top:84px;right:96px;">
              <div style="font-size:64px;line-height:1.05;font-weight:700;letter-spacing:-0.02em;">${name}</div>
              <div style="margin-top:20px;font-size:28px;line-height:1.3;opacity:.85;">
                <span style="color:${accent};font-weight:600;">${label}</span>${rest.map((r) => ` · ${r}`).join("")}
              </div>
            </div>
            <img src="${desktop}" style="position:absolute;left:96px;top:340px;width:1140px;border-radius:14px;box-shadow:0 30px 80px rgba(0,0,0,.28);" />
            <img src="${mobile}" style="position:absolute;right:96px;top:420px;width:300px;border-radius:28px;box-shadow:0 30px 80px rgba(0,0,0,.35);" />
          </div>`;
      },
      { name: esc(s.name), label: esc(label!), rest: rest.map(esc), desktop: dataUrl(desktop), mobile: dataUrl(mobile), ...vars, accent: labelColor },
    );
    await page.waitForFunction(() => [...document.images].every((i) => i.complete));
    const png = await page.screenshot({ clip: { x: 0, y: 0, width: 1600, height: 1200 } });
    const file = join(shotsDir, `${s.id}-cover.png`);
    await sharp(png).png({ compressionLevel: 9, effort: 10 }).toFile(file);
    console.log(`✓ ${s.id}: ${file.replace(root + "/", "")} — "${caption}"`);
    await page.close();
  } finally {
    stop();
  }
}
await browser.close();
process.exit(failed ? 1 : 0);
