import { expect, test } from "@playwright/test";

test("ticket options keep their content away from the border (Q-01)", async ({ page }) => {
  await page.goto("/");
  const option = page.locator("#register .pick").first();
  const inset = await option.evaluate((el) => el.querySelector("input")!.getBoundingClientRect().left - el.getBoundingClientRect().left);
  expect(inset).toBeGreaterThanOrEqual(10);
});
