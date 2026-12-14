import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

export interface QualityOptions {
  /** Company name used in titles, e.g. "Tracelane". */
  name: string;
  /** Expected JSON-LD @type on the home page (SEO-05). */
  jsonLdType: string;
  /** Absolute path of the app (to inspect .next/static for TG-06). */
  appDir: string;
}

const PAGES = ["/", "/privacy"] as const;
const WIDTHS = [360, 390, 768, 1024, 1440, 1920] as const;

async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
}

function pngSize(buf: Buffer) {
  const sig = buf.subarray(0, 8).toString("hex");
  if (sig !== "89504e470d0a1a0a") throw new Error("not a PNG");
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** Checks every site must pass. Call once from apps/<site>/e2e/quality.spec.ts. */
export function qualitySuite({ name, jsonLdType, appDir }: QualityOptions) {
  test.describe("quality", () => {
    test("Q-01 no horizontal scroll from 360 to 1920 px", async ({ page }) => {
      for (const path of PAGES) {
        for (const width of WIDTHS) {
          await page.setViewportSize({ width, height: 900 });
          await page.goto(path);
          await settle(page);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          expect(overflow, `${path} @ ${width}px overflows by ${overflow}px`).toBeLessThanOrEqual(0);
        }
      }
    });

    for (const path of [...PAGES, "/this-page-does-not-exist"]) {
      test(`Q-03 axe: no serious or critical issues on ${path}`, async ({ page }) => {
        await page.goto(path);
        await settle(page);
        const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
        const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });
    }

    test("Q-04 keyboard: Tab reaches the form and focus is visible", async ({ page }) => {
      await page.goto("/");
      await settle(page);
      // Remember every element's unfocused shadow, so a decorative one does not count as a focus ring.
      await page.evaluate(() => {
        const rest = new WeakMap<Element, string>();
        for (const el of document.querySelectorAll("*")) rest.set(el, getComputedStyle(el).boxShadow);
        (window as unknown as { restShadow: WeakMap<Element, string> }).restShadow = rest;
      });
      let reachedForm = false;
      for (let i = 0; i < 80 && !reachedForm; i++) {
        await page.keyboard.press("Tab");
        const info = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return null;
          const s = getComputedStyle(el);
          // "transparent" computes to rgba(..., 0); modern colour spaces write the alpha as "/ 0".
          const clear = /^transparent$|^rgba\(.*,\s*0\)$|\/\s*0\)$/.test(s.outlineColor);
          const outline = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 && !clear;
          const rest = (window as unknown as { restShadow: WeakMap<Element, string> }).restShadow.get(el) ?? "none";
          const visible = outline || (s.boxShadow !== "none" && s.boxShadow !== rest);
          return { inForm: Boolean(el.closest("form")), visible, tag: el.tagName };
        });
        if (info) {
          expect(info.visible, `focus not visible on ${info.tag}`).toBe(true);
          reachedForm = info.inForm;
        }
      }
      expect(reachedForm, "Tab never reached the lead form").toBe(true);
    });

    test("Q-05 reduced motion: nothing loops and every reveal is visible", async ({ browser }) => {
      const ctx = await browser.newContext({ reducedMotion: "reduce" });
      const page = await ctx.newPage();
      await page.goto("/");
      await settle(page);
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(300);
      const looping = await page.evaluate(
        () =>
          document
            .getAnimations()
            .filter((a) => a.playState === "running" && a.effect?.getTiming().iterations === Infinity).length,
      );
      expect(looping).toBe(0);
      expect(await page.locator("[data-reveal]").count(), "no [data-reveal] elements on /").toBeGreaterThan(0);
      const hidden = await page.$$eval("[data-reveal]", (els) => els.filter((e) => getComputedStyle(e).opacity !== "1").length);
      expect(hidden).toBe(0);
      await ctx.close();
    });

    test("FORM-05 'Demo project' is shown above the submit button", async ({ page }) => {
      await page.goto("/");
      const form = page.locator("form").filter({ has: page.locator("button[type=submit]") }).first();
      const mark = form.getByText("Demo project", { exact: false }).first();
      await expect(mark).toBeVisible();
      const [markBox, btnBox] = [await mark.boundingBox(), await form.locator("button[type=submit]").first().boundingBox()];
      expect(markBox!.y + markBox!.height).toBeLessThanOrEqual(btnBox!.y + 1);
    });

    test("SEO-01 every page title ends with '— Demo'; 404 has the demo footer", async ({ page }) => {
      await page.goto("/");
      await expect(page).toHaveTitle(`${name} — Demo`);
      await page.goto("/privacy");
      await expect(page).toHaveTitle(`Privacy · ${name} — Demo`);
      const res = await page.goto("/this-page-does-not-exist");
      expect(res?.status()).toBe(404);
      await expect(page).toHaveTitle(/— Demo$/);
      await expect(page.locator("footer")).toContainText("Demo project");
    });

    test("SEO-02 unique description and absolute canonical", async ({ page }) => {
      const seen = new Set<string>();
      for (const path of PAGES) {
        await page.goto(path);
        const desc = await page.locator('meta[name="description"]').getAttribute("content");
        expect(desc && desc.length >= 50 && desc.length <= 170, `${path} description length`).toBe(true);
        expect(seen.has(desc!), `${path} description duplicated`).toBe(false);
        seen.add(desc!);
        const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
        expect(canonical).toMatch(/^https?:\/\//);
        expect(new URL(canonical!).pathname).toBe(path);
      }
    });

    test("SEO-03 OG image is a 1200×630 PNG", async ({ page, request }) => {
      await page.goto("/");
      const og = await page.locator('meta[property="og:image"]').first().getAttribute("content");
      expect(og).toBeTruthy();
      const res = await request.get(new URL(og!).pathname);
      expect(res.status()).toBe(200);
      expect(pngSize(await res.body())).toEqual({ width: 1200, height: 630 });
      for (const prop of ["og:title", "og:description", "og:url", "og:type"]) {
        await expect(page.locator(`meta[property="${prop}"]`)).toHaveCount(1);
      }
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    });

    test("SEO-04 favicon, manifest, sitemap with 2 URLs, robots allows indexing", async ({ page, request }) => {
      await page.goto("/");
      const icon = await page.locator('link[rel="icon"]').first().getAttribute("href");
      expect((await request.get(icon!)).status()).toBe(200);
      const manifestHref = await page.locator('link[rel="manifest"]').getAttribute("href");
      const manifest = await (await request.get(manifestHref!)).json();
      expect(manifest.name).toContain(name);
      const sitemap = await (await request.get("/sitemap.xml")).text();
      const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname).sort();
      expect(locs).toEqual(["/", "/privacy"]);
      const robots = await (await request.get("/robots.txt")).text();
      expect(robots).toMatch(/Allow: \//);
      expect(robots).not.toMatch(/Disallow: \/\s*$/m);
      expect(robots).toMatch(/Sitemap: https?:\/\/.+\/sitemap\.xml/);
      await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    });

    test("SEO-05 JSON-LD has the expected type", async ({ page }) => {
      await page.goto("/");
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      const types = blocks.flatMap((b) => {
        const j = JSON.parse(b);
        const items = Array.isArray(j) ? j : j["@graph"] ?? [j];
        return items.map((i: { "@type": string }) => i["@type"]);
      });
      expect(types).toContain(jsonLdType);
    });

    test("TG-06 no Telegram secrets or server code in client bundles", () => {
      const files = walk(join(appDir, ".next", "static")).filter((f) => f.endsWith(".js"));
      expect(files.length).toBeGreaterThan(0);
      for (const f of files) {
        const src = readFileSync(f, "utf8");
        expect(src.includes("api.telegram.org"), f).toBe(false);
        expect(src.includes("TELEGRAM_BOT_TOKEN"), f).toBe(false);
        expect(src.includes("UPSTASH_REDIS_REST_TOKEN"), f).toBe(false);
      }
    });

    test("AN-01 analytics script is not loaded outside Vercel", async ({ page }) => {
      const requests: string[] = [];
      page.on("request", (r) => requests.push(r.url()));
      await page.goto("/");
      await settle(page);
      expect(requests.filter((u) => u.includes("/_vercel/insights"))).toEqual([]);
    });
  });
}
