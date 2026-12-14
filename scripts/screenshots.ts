/**
 * pnpm screenshots [site...]
 * Production build, reduced motion, fonts loaded, lazy images scrolled in (ART-01).
 * Event: browser clock frozen 24 d 8 h before the cohort start read from [data-cohort-start].
 */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium, type Page } from "@playwright/test";
import sharp from "sharp";
import { SITES } from "./lib/report.ts";
import { isolatedEnv, startApp } from "./lib/serve.ts";
import { SHOTS, screenshotClock } from "./lib/shots.ts";

const root = resolve(import.meta.dirname, "..");
const outDir = join(root, "screenshots");
const wanted = process.argv.slice(2);
const sites = SITES.filter((s) => wanted.length === 0 || wanted.includes(s.id));

async function prepare(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(async () => {
    await document.fonts.ready;
    // Walk the page so lazy images load, then return to the top.
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
    await Promise.all(
      [...document.images].map((img) => (img.complete ? null : new Promise((r) => img.addEventListener("load", r, { once: true })))),
    );
  });
  await page.waitForTimeout(300);
}

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
let failed = false;
for (const s of sites) {
  const stop = await startApp(join(root, "apps", s.id), s.port, isolatedEnv());
  const url = `http://localhost:${s.port}/`;
  try {
    const probe = await browser.newPage();
    await probe.goto(url);
    const cohort = await probe.locator("[data-cohort-start]").first().getAttribute("data-cohort-start").catch(() => null);
    await probe.close();

    for (const shot of SHOTS) {
      const ctx = await browser.newContext({
        viewport: { width: shot.width, height: shot.height },
        deviceScaleFactor: shot.mobile ? 2 : 1,
        isMobile: shot.mobile,
        hasTouch: shot.mobile,
        reducedMotion: "reduce",
      });
      const page = await ctx.newPage();
      if (cohort) await page.clock.install({ time: screenshotClock(cohort) });
      await page.goto(url);
      await prepare(page);
      const png = await page.screenshot({ fullPage: shot.fullPage, animations: "disabled", caret: "hide" });
      const file = join(outDir, `${s.id}-${shot.suffix}.png`);
      await sharp(png).png({ compressionLevel: 9, effort: 10 }).toFile(file);
      console.log(`✓ ${file.replace(root + "/", "")}`);
      await ctx.close();
    }
  } catch (err) {
    failed = true;
    console.error(`✗ ${s.id}: ${err instanceof Error ? err.message : err}`);
  } finally {
    stop();
  }
}
await browser.close();
process.exit(failed ? 1 : 0);
