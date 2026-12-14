import { expect, test, type Page } from "@playwright/test";

/** A date as the visitor's own calendar shows it, offset in days from today. */
const localDay = (page: Page, offset: number) =>
  page.evaluate((days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
  }, offset);

test.describe("preferred date cannot be in the past (FORM-01)", () => {
  test("the date picker starts at today", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#book [name=preferredDate]")).toHaveAttribute("min", await localDay(page, 0));
  });

  test("a typed past date is refused before anything is sent", async ({ page }) => {
    let requests = 0;
    await page.route("**/api/lead", (route) => {
      requests++;
      return route.fulfill({ status: 200, json: { ok: true } });
    });
    await page.goto("/");
    const form = page.locator("#book form");
    await form.locator("[name=name]").fill("Alex Rowan");
    await form.locator("[name=phone]").fill("555-0199");
    await form.locator("select[name=service]").selectOption("Fillings");
    await form.locator("[name=consent]").check();
    await form.locator("[name=preferredDate]").fill(await localDay(page, -1));
    await form.locator("button[type=submit]").click();
    await expect(form.getByText("Please pick today or a later date.")).toBeVisible();
    await expect(form.locator("[name=preferredDate]")).toBeFocused();
    expect(requests).toBe(0);
  });
});
