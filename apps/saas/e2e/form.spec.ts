import { expect, test, type Page } from "@playwright/test";

const form = (page: Page) => page.locator("#demo form");

async function fillValid(page: Page) {
  const f = form(page);
  await f.getByLabel("Work email").fill("sam@example.com");
  await f.getByLabel("Your name").fill("Sam Rowan");
  await f.getByLabel("Team size").selectOption("2–10");
  await f.getByLabel("Plan").selectOption("Team");
}

test.describe("demo form (FORM-01..05)", () => {
  test("shows Demo project above the submit button", async ({ page }) => {
    await page.goto("/");
    await expect(form(page).getByText("Demo project")).toBeVisible();
  });

  test("client validation: errors next to fields, linked with aria-describedby, no request sent", async ({ page }) => {
    let calls = 0;
    await page.route("**/api/lead", (r) => {
      calls++;
      return r.abort();
    });
    await page.goto("/");
    await form(page).getByRole("button", { name: "Book a demo" }).click();
    const email = form(page).getByLabel("Work email");
    await expect(email).toHaveAttribute("aria-invalid", "true");
    const id = await email.getAttribute("aria-describedby");
    expect(id).toBeTruthy();
    await expect(page.locator(`[id="${id}"]`)).toHaveText("Please enter a valid email address.");
    await expect(page.locator(`[id="${(await form(page).getByLabel("Team size").getAttribute("aria-describedby"))!}"]`)).toHaveText(
      "Please choose your team size.",
    );
    expect(calls).toBe(0);
  });

  test("success: spinner + disabled button while sending, then success state in the form", async ({ page }) => {
    let body: { fields: Record<string, string>; honeypot: string } | undefined;
    await page.route("**/api/lead", async (r) => {
      body = r.request().postDataJSON();
      await new Promise((res) => setTimeout(res, 600));
      await r.fulfill({ json: { ok: true } });
    });
    await page.goto("/");
    await fillValid(page);
    const btn = form(page).getByRole("button", { name: /Book a demo/ });
    await btn.click();
    await expect(btn).toBeDisabled();
    await expect(btn).toHaveAttribute("aria-busy", "true");
    await expect(form(page).getByRole("status")).toContainText("Thanks, Sam");
    expect(body?.fields).toMatchObject({ email: "sam@example.com", teamSize: "2–10", plan: "Team" });
    expect(body?.honeypot).toBe("");
  });

  test("server 422 field errors are shown next to the field", async ({ page }) => {
    await page.route("**/api/lead", (r) =>
      r.fulfill({
        status: 422,
        json: { ok: false, error: "invalid", message: "Please check the highlighted fields.", fieldErrors: { email: "That domain looks wrong." } },
      }),
    );
    await page.goto("/");
    await fillValid(page);
    await form(page).getByRole("button", { name: /Book a demo/ }).click();
    const email = form(page).getByLabel("Work email");
    await expect(email).toHaveAttribute("aria-invalid", "true");
    const id = await email.getAttribute("aria-describedby");
    await expect(page.locator(`[id="${id}"]`)).toHaveText("That domain looks wrong.");
    await expect(email).toHaveValue("sam@example.com");
  });

  test("server 500 shows an error and Try again keeps the input and succeeds", async ({ page }) => {
    let fail = true;
    await page.route("**/api/lead", (r) =>
      fail
        ? r.fulfill({ status: 500, json: { ok: false, error: "delivery-failed", message: "We couldn't send your request. Please try again in a moment." } })
        : r.fulfill({ json: { ok: true } }),
    );
    await page.goto("/");
    await fillValid(page);
    await form(page).getByLabel("Message (optional)").fill("Evaluating for 12 people.");
    await form(page).getByRole("button", { name: /Book a demo/ }).click();
    await expect(form(page).getByRole("alert")).toContainText("We couldn't send your request");
    await expect(form(page).getByLabel("Message (optional)")).toHaveValue("Evaluating for 12 people.");
    fail = false;
    await form(page).getByRole("button", { name: "Try again" }).click();
    await expect(form(page).getByRole("status")).toContainText("Thanks, Sam");
  });

  test("honeypot input exists, is hidden from people and assistive tech", async ({ page }) => {
    await page.goto("/");
    const hp = form(page).locator('input[name="hp_extra"]');
    await expect(hp).toHaveCount(1);
    await expect(hp).toHaveAttribute("aria-hidden", "true");
    await expect(hp).toHaveAttribute("tabindex", "-1");
    await expect(hp).not.toBeInViewport();
  });
});

test.describe("demo form accessibility (A4)", () => {
  const ok = (r: import("@playwright/test").Route) => r.fulfill({ status: 200, json: { ok: true } });

  test("a failed client submit focuses the first invalid field and announces errors", async ({ page }) => {
    await page.goto("/");
    await form(page).getByRole("button", { name: "Book a demo" }).click();
    const email = form(page).getByLabel("Work email");
    await expect(email).toBeFocused();
    const id = await email.getAttribute("aria-describedby");
    await expect(page.locator(`[id="${id}"]`)).toHaveAttribute("role", "alert");
  });

  test("a server 422 focuses the first invalid field", async ({ page }) => {
    await page.route("**/api/lead", (r) =>
      r.fulfill({ status: 422, json: { ok: false, error: "invalid", message: "Check fields.", fieldErrors: { name: "Please enter your name." } } }),
    );
    await page.goto("/");
    await fillValid(page);
    await form(page).getByRole("button", { name: "Book a demo" }).click();
    await expect(form(page).getByLabel("Your name")).toBeFocused({ timeout: 10_000 });
  });

  test("after success the success region has focus", async ({ page }) => {
    await page.route("**/api/lead", ok);
    await page.goto("/");
    await fillValid(page);
    await form(page).getByRole("button", { name: "Book a demo" }).click();
    await expect(form(page).getByRole("status")).toBeFocused({ timeout: 10_000 });
  });

  test("focus stays on the field while sending", async ({ page }) => {
    await page.route("**/api/lead", async (r) => {
      await new Promise((res) => setTimeout(res, 1200));
      await ok(r);
    });
    await page.goto("/");
    await fillValid(page);
    const name = form(page).getByLabel("Your name");
    await name.focus();
    await page.keyboard.press("Enter");
    await expect(form(page).locator(".spinner")).toBeVisible();
    await expect(name).toBeFocused();
    await expect(form(page).getByRole("button", { name: /Book a demo/ })).toBeDisabled();
  });
});
