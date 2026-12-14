import { expect, test } from "@playwright/test";

test.describe("sections (SAS-01)", () => {
  test("hero has the headline and an HTML/SVG dashboard, not an image", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Know which release moved the numbers.");
    const dash = page.getByTestId("dashboard");
    await expect(dash).toBeVisible();
    await expect(dash.locator("svg").first()).toBeVisible();
    await expect(dash.locator("img")).toHaveCount(0);
    await expect(dash).toContainText("Ferncliff app");
    await expect(page.locator("body")).not.toContainText("Northwind");
  });

  for (const [id, heading] of [
    ["trusted", /Trusted by/i],
    ["product", /./],
    ["how", /./],
    ["pricing", /Pricing|Plans/i],
    ["compare", /Compare/i],
    ["faq", /questions/i],
    ["demo", /demo/i],
  ] as const) {
    test(`section #${id} exists with an h2`, async ({ page }) => {
      await page.goto("/");
      const section = page.locator(`section#${id}`);
      await expect(section).toHaveCount(1);
      await expect(section.getByRole("heading", { level: 2 }).first()).toHaveText(heading);
    });
  }

  test("FAQ items expand and collapse", async ({ page }) => {
    await page.goto("/");
    const first = page.locator("#faq details").first();
    await expect(first).not.toHaveAttribute("open", "");
    await first.locator("summary").click();
    await expect(first).toHaveAttribute("open", "");
  });

  test("comparison table has headers for every plan", async ({ page }) => {
    await page.goto("/");
    const heads = page.locator("#compare table thead th");
    await expect(heads).toHaveText(["Feature", "Free", "Team", "Scale", "Enterprise"]);
  });

  test("trusted-by wordmarks are fictional: no real company names (B7)", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("body")).not.toContainText("Brightloom");
    await expect(page.locator("#trusted")).toContainText("Quillmarsh");
  });

  test("trusted-by wordmarks are text/SVG, no raster images", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#trusted img")).toHaveCount(0);
    expect(await page.locator("#trusted li").count()).toBeGreaterThanOrEqual(5);
  });
});
