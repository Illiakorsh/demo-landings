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
    expect(text).not.toMatch(/Nothing is stored in a database/);
  });
});

test.describe("own identity (B3)", () => {
  test("uses its own phone and email, not the dental ones", async ({ page }) => {
    for (const path of ["/", "/privacy"]) {
      await page.goto(path);
      const html = await page.content();
      expect(html, path).not.toContain("555-0142");
      expect(html, path).not.toContain("14 Quay Street");
      expect(html, path).not.toContain("hello@example.com");
    }
    await page.goto("/");
    await expect(page.locator("footer")).toContainText("555-0163");
    await expect(page.locator("footer")).toContainText("crew@example.com");
    await expect(page.locator("#faq")).toContainText("crew@example.com");
  });
});

test.describe("small fixes (B4)", () => {
  test("JSON-LD courseWorkload matches 5 days x 3 h live", async ({ page }) => {
    await page.goto("/");
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!);
    expect(ld.hasCourseInstance.courseWorkload).toBe("PT15H");
  });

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
