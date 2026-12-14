import { expect, test } from "@playwright/test";

const TELEGRAM_FACTS = [
  /Telegram/,
  /time (of|you)|the time/i,
  /page address|page URL/i,
  /browser language/i,
  /country/i,
  /Upstash Redis/,
  /10 minutes/,
  /IP address/,
];

async function bodyText(page: import("@playwright/test").Page) {
  return (await page.locator("main").innerText()).replace(/\s+/g, " ");
}

test.describe("honest privacy page (B2)", () => {
  test("states what reaches Telegram and the 10-minute IP rate-limit record, and no false database claim", async ({ page }) => {
    await page.goto("/privacy");
    const text = await bodyText(page);
    for (const fact of TELEGRAM_FACTS) expect(text, String(fact)).toMatch(fact);
    expect(text).not.toContain("Nothing is stored in a database");
  });
});

test.describe("manifest and colours (B4)", () => {
  test("manifest theme_color matches the page background", async ({ page, request }) => {
    const m = await (await request.get("/manifest.webmanifest")).json();
    await page.goto("/");
    // The CSS minifier may shorten #ffffff to #fff, so expand before comparing.
    const bg = (await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--color-bg").trim()))
      .toLowerCase()
      .replace(/^#(.)(.)(.)$/, "#$1$1$2$2$3$3");
    expect(m.theme_color.toLowerCase()).toBe(bg);
    expect(m.background_color.toLowerCase()).toBe(bg);
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", new RegExp(`^${bg}$`, "i"));
  });
});
