import { expect, test } from "@playwright/test";

const SECTIONS = ["services", "approach", "prices", "testimonials", "faq", "book", "contact"];
const PRICES: [string, string][] = [
  ["Check-up & cleaning", "from $90"],
  ["Fillings", "from $130"],
  ["Whitening", "from $220"],
  ["Invisible aligners", "from $2,800"],
  ["Implants", "from $1,400"],
  ["Emergency visit", "from $110"],
];

test.describe("dental landing", () => {
  test("DEN-01 hero copy and every section is present with a heading", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Gentle dentistry");
    for (const id of SECTIONS) {
      const section = page.locator(`section#${id}`);
      await expect(section, id).toHaveCount(1);
      expect(await section.getByRole("heading").count(), `${id} has a heading`).toBeGreaterThan(0);
    }
  });

  test("DEN-01 prices section lists the agreed 'from $…' prices", async ({ page }) => {
    await page.goto("/");
    const prices = page.locator("#prices");
    for (const [service, price] of PRICES) {
      const row = prices.locator("li", { hasText: service }).first();
      await expect(row).toContainText(price);
    }
  });

  test("DEN-01 contacts: address, hours, phone, email, no map", async ({ page }) => {
    await page.goto("/");
    const contact = page.locator("#contact");
    await expect(contact).toContainText("14 Quay Street");
    await expect(contact).toContainText("Port Ellery");
    await expect(contact).toContainText("Saturday");
    await expect(contact.locator('a[href="tel:5550142"]')).toBeVisible();
    await expect(contact.locator('a[href="mailto:hello@example.com"]')).toBeVisible();
    await expect(page.locator("iframe")).toHaveCount(0);
  });

  test("team section uses monograms, and every image has alt text", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#approach [data-monogram]")).toHaveCount(4);
    const missing = await page.$$eval("img", (imgs) => imgs.filter((i) => !i.getAttribute("alt")).length);
    expect(missing).toBe(0);
  });

  test("no requests leave the origin (no maps, no fonts CDN)", async ({ page }) => {
    const external: string[] = [];
    page.on("request", (r) => {
      const u = new URL(r.url());
      if (u.protocol.startsWith("http") && u.origin !== new URL(page.url() === "about:blank" ? "http://localhost:3101" : page.url()).origin) external.push(r.url());
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(external).toEqual([]);
  });

  test("S.3 scroll reveals: below-the-fold blocks fade in once scrolled to", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const target = page.locator("#faq [data-reveal]").first();
    await expect(page.locator("[data-reveal]").first()).toHaveCount(1);
    expect(await page.locator("[data-reveal]").count()).toBeGreaterThanOrEqual(8);
    await expect(target).not.toHaveAttribute("data-in", "");
    await target.scrollIntoViewIfNeeded();
    await expect(target).toHaveAttribute("data-in", "");
    await expect(target).toHaveCSS("opacity", "1");
  });

  test("S.3 choosing a price prefills the booking form", async ({ page }) => {
    await page.goto("/");
    await page.locator("#prices li", { hasText: "Whitening" }).getByRole("link", { name: /book/i }).click();
    await expect(page.locator("#book select[name=service]")).toHaveValue("Whitening");
    await expect(page).toHaveURL(/#book$/);
  });

  test.describe("narrow viewport", () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test("mobile menu toggles", async ({ page }) => {
      await page.goto("/");
      const btn = page.getByRole("button", { name: "Menu" });
      await expect(btn).toHaveAttribute("aria-expanded", "false");
      await btn.click();
      await expect(btn).toHaveAttribute("aria-expanded", "true");
      await expect(page.locator("#mobile-menu").getByRole("link", { name: "Prices" })).toBeVisible();
    });
  });
});
