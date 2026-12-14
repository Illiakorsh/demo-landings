import { expect, test, type Page } from "@playwright/test";

/** Brings every reveal block into view, one at a time, and expects each to become visible. */
async function expectEveryBlockToAppear(page: Page) {
  const blocks = page.locator("[data-reveal]");
  const count = await blocks.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const block = blocks.nth(i);
    await block.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(block, `block ${i + 1} of ${count}`).toHaveCSS("opacity", "1");
  }
}

test.describe("arriving on the home page from another page (Q-01)", () => {
  test("every block is visible after in-app navigation from /privacy", async ({ page }) => {
    await page.goto("/privacy");
    await page.waitForLoadState("networkidle");
    await page.locator('header a[href="/"]:visible, header a[href^="/#"]:visible').first().click();
    await expect(page).toHaveURL(/\/(#.*)?$/);
    await expect(page.locator("[data-reveal]").first()).toBeAttached();
    await expectEveryBlockToAppear(page);
  });

  test("every block is visible after going back and forth", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.locator('footer a[href="/privacy"]').click();
    await expect(page).toHaveURL(/\/privacy$/);
    await page.goBack();
    await expect(page.locator("[data-reveal]").first()).toBeAttached();
    await expectEveryBlockToAppear(page);
  });
});
