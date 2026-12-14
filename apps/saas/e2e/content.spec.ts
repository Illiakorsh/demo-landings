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
  test("states what reaches Telegram and the 10-minute IP rate-limit record", async ({ page }) => {
    await page.goto("/privacy");
    const text = await bodyText(page);
    for (const fact of TELEGRAM_FACTS) expect(text, String(fact)).toMatch(fact);
  });
});

test.describe("own identity (B3)", () => {
  test("uses its own address, phone and email, not the dental ones", async ({ page }) => {
    for (const path of ["/", "/privacy"]) {
      await page.goto(path);
      const html = await page.content();
      expect(html, path).not.toContain("14 Quay Street");
      expect(html, path).not.toContain("555-0142");
      expect(html, path).not.toContain("hello@example.com");
    }
    await page.goto("/");
    const text = await bodyText(page);
    expect(text).toContain("555-0177");
    expect(text).toContain("team@example.com");
    await expect(page.locator("footer")).toContainText("Port Ellery");
    await expect(page.locator('a[href="tel:+15550177"]')).toHaveCount(1);
  });
});

test.describe("small fixes (B4)", () => {
  test("demo facts read $0, not '0 $'", async ({ page }) => {
    await page.goto("/");
    const facts = page.locator(".demo-facts");
    await expect(facts).toContainText("$0");
    await expect(facts).not.toContainText("0 $");
  });

  test("success copy is natural and still honest about the demo", async ({ page }) => {
    await page.route("**/api/lead", (r) => r.fulfill({ status: 200, json: { ok: true } }));
    await page.goto("/");
    const f = page.locator("#demo form");
    await f.getByLabel("Work email").fill("sam@example.com");
    await f.getByLabel("Your name").fill("Sam Rowan");
    await f.getByLabel("Team size").selectOption("2–10");
    await f.getByLabel("Plan").selectOption("Team");
    await f.getByRole("button", { name: "Book a demo" }).click();
    const done = f.getByRole("status");
    await expect(done).toContainText("This is a demo, so no one will call", { timeout: 10_000 });
    await expect(done).toContainText("Telegram");
    await expect(done).not.toContainText("a real person at the portfolio owner");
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
