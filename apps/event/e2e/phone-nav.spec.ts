import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 375, height: 812 } });

test("the sections stay one tap away on a phone (Q-01)", async ({ page }) => {
  await page.goto("/");
  const nav = page.locator("header nav");
  for (const name of ["Programme", "Mentors", "FAQ"]) {
    const link = nav.getByRole("link", { name, exact: true });
    await expect(link).toBeVisible();
    const box = (await link.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x + box.width).toBeLessThanOrEqual(375);
  }
});
