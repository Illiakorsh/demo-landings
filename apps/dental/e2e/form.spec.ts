import { expect, test, type Page } from "@playwright/test";

async function fill(page: Page) {
  const form = page.locator("#book form");
  await form.locator("[name=name]").fill("Alex Rowan");
  await form.locator("[name=phone]").fill("555-0199");
  await form.locator("select[name=service]").selectOption("Fillings");
  await form.locator("[name=consent]").check();
  return form;
}

test.describe("booking form (FORM-01..05)", () => {
  test("empty submit shows linked field errors and sends nothing", async ({ page }) => {
    let calls = 0;
    await page.route("**/api/lead", (r) => {
      calls++;
      return r.fulfill({ status: 200, json: { ok: true } });
    });
    await page.goto("/");
    const form = page.locator("#book form");
    await form.locator("button[type=submit]").click();
    for (const name of ["name", "phone", "service", "consent"]) {
      const input = form.locator(`[name=${name}]`).first();
      await expect(input).toHaveAttribute("aria-invalid", "true");
      const id = await input.getAttribute("aria-describedby");
      expect(id, name).toBeTruthy();
      await expect(page.locator(`[id="${id}"]`)).not.toBeEmpty();
    }
    expect(calls).toBe(0);
  });

  test("success: spinner while sending, button disabled, success message replaces the form", async ({ page }) => {
    let calls = 0;
    await page.route("**/api/lead", async (r) => {
      calls++;
      const body = r.request().postDataJSON();
      expect(body.fields.service).toBe("Fillings");
      expect(body.honeypot).toBe("");
      await new Promise((res) => setTimeout(res, 400));
      await r.fulfill({ status: 200, json: { ok: true } });
    });
    await page.goto("/");
    const form = await fill(page);
    const submit = form.locator("button[type=submit]");
    await submit.click();
    await expect(submit).toBeDisabled();
    await expect(submit).toHaveAttribute("aria-busy", "true");
    await expect(form.locator("[data-spinner]")).toBeVisible();
    await submit.click({ force: true, timeout: 500 }).catch(() => undefined);
    await expect(page.locator("#book [role=status]")).toContainText("request is in", { timeout: 10_000 });
    expect(calls).toBe(1);
  });

  test("422 server field errors are shown next to the fields", async ({ page }) => {
    await page.route("**/api/lead", (r) =>
      r.fulfill({ status: 422, json: { ok: false, error: "invalid", message: "Please check the highlighted fields.", fieldErrors: { phone: "Please enter a valid phone number." } } }),
    );
    await page.goto("/");
    const form = await fill(page);
    await form.locator("button[type=submit]").click();
    const phone = form.locator("[name=phone]");
    await expect(phone).toHaveAttribute("aria-invalid", "true", { timeout: 10_000 });
    const id = await phone.getAttribute("aria-describedby");
    await expect(page.locator(`[id="${id}"]`)).toHaveText("Please enter a valid phone number.");
    await expect(form.locator("[name=name]")).toHaveValue("Alex Rowan");
  });

  test("500 shows an error with Try again, input is kept, retry succeeds", async ({ page }) => {
    let n = 0;
    await page.route("**/api/lead", (r) => {
      n++;
      return n === 1
        ? r.fulfill({ status: 500, json: { ok: false, error: "delivery-failed", message: "We couldn't send your request. Please try again in a moment." } })
        : r.fulfill({ status: 200, json: { ok: true } });
    });
    await page.goto("/");
    const form = await fill(page);
    await form.locator("button[type=submit]").click();
    await expect(page.locator("#book [role=alert]")).toContainText("couldn't send", { timeout: 10_000 });
    await expect(form.locator("[name=name]")).toHaveValue("Alex Rowan");
    await expect(form.locator("[name=phone]")).toHaveValue("555-0199");
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.locator("#book [role=status]")).toBeVisible({ timeout: 10_000 });
    expect(n).toBe(2);
  });

  test("honeypot is hidden from humans and 'Demo project' sits above submit", async ({ page }) => {
    await page.goto("/");
    const hp = page.locator("#book input[name=hp_extra]");
    await expect(hp).toHaveCount(1);
    const box = await hp.boundingBox();
    expect(box === null || box.x < 0 || box.width <= 1 || box.y < 0 || box.height <= 1).toBe(true);
    await expect(page.locator("#book form")).toContainText("Demo project");
  });
});

test.describe("booking form accessibility (A4)", () => {
  const ok = (r: import("@playwright/test").Route) => r.fulfill({ status: 200, json: { ok: true } });

  test("a failed client submit focuses the first invalid field and announces errors", async ({ page }) => {
    await page.goto("/");
    const form = page.locator("#book form");
    await form.locator("button[type=submit]").click();
    await expect(form.locator("[name=name]")).toBeFocused();
    const id = await form.locator("[name=name]").getAttribute("aria-describedby");
    await expect(page.locator(`[id="${id}"]`)).toHaveAttribute("role", "alert");
  });

  test("a server 422 focuses the first invalid field", async ({ page }) => {
    await page.route("**/api/lead", (r) =>
      r.fulfill({ status: 422, json: { ok: false, error: "invalid", message: "Check fields.", fieldErrors: { phone: "Please enter a phone number." } } }),
    );
    await page.goto("/");
    const form = await fill(page);
    await form.locator("button[type=submit]").click();
    await expect(form.locator("[name=phone]")).toBeFocused({ timeout: 10_000 });
  });

  test("after success the success region has focus", async ({ page }) => {
    await page.route("**/api/lead", ok);
    await page.goto("/");
    const form = await fill(page);
    await form.locator("button[type=submit]").click();
    await expect(page.locator("#book [role=status]")).toBeFocused({ timeout: 10_000 });
  });

  test("focus stays on the field while sending", async ({ page }) => {
    await page.route("**/api/lead", async (r) => {
      await new Promise((res) => setTimeout(res, 1200));
      await ok(r);
    });
    await page.goto("/");
    const form = await fill(page);
    await form.locator("[name=phone]").focus();
    await page.keyboard.press("Enter");
    await expect(form.locator("[data-spinner]")).toBeVisible();
    await expect(form.locator("[name=phone]")).toBeFocused();
    await expect(form.locator("button[type=submit]")).toBeDisabled();
  });
});
