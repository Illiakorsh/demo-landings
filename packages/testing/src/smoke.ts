import { expect, test } from "@playwright/test";

/** Stays valid for the whole life of a site: status, demo marks, API wiring. */
export function smokeSuite({ name }: { name: string }) {
  test.describe("smoke", () => {
    test("home responds 200 and carries the demo marks (SEO-01)", async ({ page }) => {
      const res = await page.goto("/");
      expect(res?.status()).toBe(200);
      await expect(page).toHaveTitle(`${name} — Demo`);
      await expect(page.locator("footer")).toContainText("Demo project");
    });

    test("lead API is wired and validates input (FORM-01)", async ({ request }) => {
      const res = await request.post("/api/lead", { data: { fields: {}, honeypot: "", elapsedMs: 5000 } });
      expect(res.status()).toBe(422);
      expect((await res.json()).ok).toBe(false);
    });
  });
}
