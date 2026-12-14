import { expect, test } from "@playwright/test";

test.describe("narrow header (Q-01)", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("the wordmark link is a comfortable tap target", async ({ page }) => {
    await page.goto("/");
    const box = await page.locator("header a.brand").boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  });
});
