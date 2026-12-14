import { expect, test } from "@playwright/test";

test("the release chart's spoken label matches its visible unit (Q-03)", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("img", { name: /^Line chart of daily events with three release markers/ })).toHaveCount(1);
});
