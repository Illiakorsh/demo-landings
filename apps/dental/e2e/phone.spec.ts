import { expect, test } from "@playwright/test";

test("the FAQ intro's phone number can be tapped to call (DEN-01)", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#faq").getByRole("link", { name: "555-0142" })).toHaveAttribute("href", /^tel:/);
});
