import { expect, test } from "@playwright/test";

test.describe("narrow header and 404 (Q-01, SEO-01)", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("brand and ticket button stay on one line at 375px", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const lines = (selector: string) =>
      page.locator(selector).first().evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const tops = [...range.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round(r.top + r.height / 2));
        return tops.reduce<number[]>((seen, t) => (seen.some((s) => Math.abs(s - t) < 10) ? seen : [...seen, t]), []).length;
      });
    expect(await lines("header nav a.btn")).toBe(1);
    expect(await lines("header nav a.brand")).toBe(1);
  });

  test("the 404 title says the page was not found", async ({ page }) => {
    await page.goto("/no-such-page");
    await expect(page).toHaveTitle("Page not found · Shipwright Sprint — Demo");
  });
});
