import { expect, test } from "@playwright/test";

const price = (page: import("@playwright/test").Page, plan: string) => page.locator(`[data-plan="${plan}"] [data-price]`);

test.describe("pricing (SAS-02, SAS-03)", () => {
  test("monthly by default: $0, $29, $99 and Enterprise is Custom", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: /^Monthly/ })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: /^Yearly/ })).toHaveAttribute("aria-pressed", "false");
    await expect(price(page, "Free")).toHaveText("$0");
    await expect(price(page, "Team")).toHaveText("$29");
    await expect(price(page, "Scale")).toHaveText("$99");
    await expect(price(page, "Enterprise")).toHaveText("Custom");
  });

  test("toggle works from the keyboard and switches to $290 / $990", async ({ page }) => {
    await page.goto("/");
    const yearly = page.getByRole("button", { name: /^Yearly/ });
    await yearly.focus();
    await page.keyboard.press("Enter");
    await expect(yearly).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: /^Monthly/ })).toHaveAttribute("aria-pressed", "false");
    await expect(price(page, "Team")).toHaveText("$290");
    await expect(price(page, "Scale")).toHaveText("$990");
    await expect(page.locator('[data-plan="Team"]')).toContainText("/yr");
    await expect(page.locator('[data-plan="Team"]')).toContainText("2 months free");

    const monthly = page.getByRole("button", { name: /^Monthly/ });
    await monthly.focus();
    await page.keyboard.press("Space");
    await expect(price(page, "Team")).toHaveText("$29");
  });

  test("Tab reaches the toggle, then a plan CTA", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /^Monthly/ }).focus();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: /^Yearly/ })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.locator("#pricing [data-plan] a:focus")).toHaveCount(1);
  });

  for (const [cta, plan] of [
    ["Start free", "Free"],
    ["Choose Team", "Team"],
    ["Choose Scale", "Scale"],
    ["Contact sales", "Enterprise"],
  ] as const) {
    test(`CTA "${cta}" scrolls to the form with ${plan} preselected`, async ({ page }) => {
      await page.goto("/");
      await page.locator("#pricing").getByRole("link", { name: cta }).click();
      await expect(page.locator("#demo form").getByLabel("Plan")).toHaveValue(plan);
      await expect(page.locator("#demo form")).toBeInViewport();
      expect(new URL(page.url()).hash).toBe("#demo");
    });
  }

  test("prefill survives a billing toggle", async ({ page }) => {
    await page.goto("/");
    await page.locator("#pricing").getByRole("link", { name: "Choose Scale" }).click();
    await expect(page.locator("#demo form").getByLabel("Plan")).toHaveValue("Scale");
    const yearly = page.getByRole("button", { name: /^Yearly/ });
    await yearly.click();
    await expect(yearly).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#demo form").getByLabel("Plan")).toHaveValue("Scale");
    const monthly = page.getByRole("button", { name: /^Monthly/ });
    await monthly.click();
    await expect(monthly).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#demo form").getByLabel("Plan")).toHaveValue("Scale");
  });
});
