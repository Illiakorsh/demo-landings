import { expect, test, type Page } from "@playwright/test";

/** Holds back every script, so the page is visible but not yet interactive (a slow phone). */
async function loadWithoutScripts(page: Page) {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/_next/static/**/*.js", async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  return release;
}

test.describe("form before the page is interactive (FORM-01, FORM-04)", () => {
  test("text typed before the scripts arrive is kept", async ({ page }) => {
    const release = await loadWithoutScripts(page);
    const form = page.locator("#register form");
    await form.locator("[name=name]").fill("Alex Rivera");
    release();
    await page.waitForLoadState("networkidle");
    await form.locator("button[type=submit]").click();
    // The other fields are empty and complain; the one that was filled must not.
    await expect(form.locator('[role="alert"]').first()).toBeVisible();
    await expect(form.locator("[name=name]")).toHaveAttribute("aria-invalid", "false");
    await expect(form.locator("[name=name]")).toHaveValue("Alex Rivera");
  });

  test("an early Enter never puts personal data into the URL", async ({ page }) => {
    const release = await loadWithoutScripts(page);
    const form = page.locator("#register form");
    await form.locator("[name=name]").fill("Alex Rivera");
    await expect(form.locator("button[type=submit]")).toBeDisabled();
    await form.locator("[name=name]").press("Enter");
    await page.waitForTimeout(800);
    expect(new URL(page.url()).search).toBe("");
    await expect(form).toHaveAttribute("method", "post");
    release();
    await page.waitForLoadState("networkidle");
    await expect(form.locator("button[type=submit]")).toBeEnabled();
  });
});
