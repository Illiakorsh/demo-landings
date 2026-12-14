import { expect, test, type Page, type Route } from "@playwright/test";

const ok = (route: Route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) });

async function fill(page: Page, ticket = "Standard") {
  await page.goto("/#register");
  await page.getByLabel("Name", { exact: true }).fill("Alex Rivera");
  await page.getByLabel("Email", { exact: true }).fill("alex@example.com");
  await page.getByRole("radio", { name: new RegExp(`^${ticket.replace("+", "\\+")}`) }).check();
}

const submit = (page: Page) => page.locator('#register button[type="submit"]');

test.describe("registration form (FORM-01..05)", () => {
  test("shows the Demo project note above the submit button and a hidden honeypot", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#register form").getByText("Demo project")).toBeVisible();
    const hp = page.locator('#register input[name="hp_extra"]');
    await expect(hp).toHaveCount(1);
    await expect(hp).toHaveAttribute("tabindex", "-1");
    expect(await hp.evaluate((el) => el.getBoundingClientRect().width * el.getBoundingClientRect().height)).toBeLessThanOrEqual(1);
  });

  test("empty submit shows linked field errors and sends nothing", async ({ page }) => {
    let calls = 0;
    await page.route("**/api/lead", async (r) => {
      calls++;
      await ok(r);
    });
    await page.goto("/#register");
    await submit(page).click();
    const email = page.getByLabel("Email", { exact: true });
    await expect(email).toHaveAttribute("aria-invalid", "true");
    const id = await email.getAttribute("aria-describedby");
    expect(id).toBeTruthy();
    await expect(page.locator(`[id="${id}"]`)).toHaveText("Please enter a valid email address.");
    await expect(page.getByLabel("Name", { exact: true })).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByRole("group", { name: "Ticket" })).toHaveAttribute("aria-describedby", /.+/);
    expect(calls).toBe(0);
  });

  test("success shows 'You're on the list' with the cohort start date", async ({ page }) => {
    let body: { fields?: Record<string, string>; honeypot?: string } = {};
    await page.route("**/api/lead", async (r) => {
      body = r.request().postDataJSON();
      await ok(r);
    });
    await fill(page, "Live + code review");
    await submit(page).click();
    const done = page.getByRole("status").filter({ hasText: "You're on the list" });
    await expect(done).toBeVisible({ timeout: 10_000 });
    const start = await page.locator("#timer").getAttribute("data-cohort-start");
    const label = await page.locator("#timer-sr").textContent();
    const longDate = /starts (\w+ \d+ \w+ \d{4})/.exec(label!)![1]!;
    expect(start).toBeTruthy();
    await expect(done).toContainText(longDate);
    expect(body.fields).toMatchObject({ name: "Alex Rivera", email: "alex@example.com", ticket: "Live + code review" });
    expect(body.honeypot).toBe("");
  });

  test("while sending: spinner, disabled button, no double submit", async ({ page }) => {
    let calls = 0;
    await page.route("**/api/lead", async (r) => {
      calls++;
      await new Promise((res) => setTimeout(res, 1200));
      await ok(r);
    });
    await fill(page);
    await expect(submit(page)).toHaveText("Reserve my seat");
    await submit(page).click();
    await expect(submit(page)).toBeDisabled();
    await expect(submit(page)).toHaveAttribute("aria-busy", "true");
    await expect(page.locator("#register [data-spinner]")).toBeVisible();
    await expect(page.getByText("You're on the list")).toBeVisible({ timeout: 10_000 });
    expect(calls).toBe(1);
  });

  test("server 422 puts the message on the field", async ({ page }) => {
    await page.route("**/api/lead", (r) =>
      r.fulfill({
        status: 422,
        contentType: "application/json",
        body: JSON.stringify({ ok: false, error: "invalid", message: "Please check the highlighted fields.", fieldErrors: { email: "Please enter a valid email address." } }),
      }),
    );
    await fill(page);
    await submit(page).click();
    const email = page.getByLabel("Email", { exact: true });
    await expect(email).toHaveAttribute("aria-invalid", "true", { timeout: 10_000 });
    const id = await email.getAttribute("aria-describedby");
    await expect(page.locator(`[id="${id}"]`)).toContainText("valid email");
    await expect(email).toHaveValue("alex@example.com");
    await expect(submit(page)).toBeEnabled();
  });

  test("server 500 shows an error and 'Try again' keeps the input and succeeds", async ({ page }) => {
    let n = 0;
    await page.route("**/api/lead", (r) => {
      n++;
      if (n === 1) {
        return r.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ ok: false, error: "delivery-failed", message: "We couldn't send your request. Please try again in a moment." }) });
      }
      return ok(r);
    });
    await fill(page, "Team of 3");
    await submit(page).click();
    const alert = page.locator("#register").getByRole("alert");
    await expect(alert).toContainText("couldn't send", { timeout: 10_000 });
    await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Alex Rivera");
    await expect(page.getByRole("radio", { name: /^Team of 3/ })).toBeChecked();
    await alert.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByText("You're on the list")).toBeVisible({ timeout: 10_000 });
    expect(n).toBe(2);
  });
});

test.describe("registration form accessibility (A4)", () => {
  test("a failed client submit focuses the first invalid field and announces errors", async ({ page }) => {
    await page.goto("/#register");
    await submit(page).click();
    const name = page.getByLabel("Name", { exact: true });
    await expect(name).toBeFocused();
    const id = await name.getAttribute("aria-describedby");
    await expect(page.locator(`[id="${id}"]`)).toHaveAttribute("role", "alert");
  });

  test("an invalid ticket choice focuses the first ticket radio", async ({ page }) => {
    await page.goto("/#register");
    await page.getByLabel("Name", { exact: true }).fill("Alex Rivera");
    await page.getByLabel("Email", { exact: true }).fill("alex@example.com");
    await submit(page).click();
    await expect(page.getByRole("radio").first()).toBeFocused();
  });

  test("a server 422 focuses the first invalid field", async ({ page }) => {
    await page.route("**/api/lead", (r) =>
      r.fulfill({ status: 422, contentType: "application/json", body: JSON.stringify({ ok: false, error: "invalid", message: "Check fields.", fieldErrors: { email: "Please enter a valid email address." } }) }),
    );
    await fill(page);
    await submit(page).click();
    await expect(page.getByLabel("Email", { exact: true })).toBeFocused({ timeout: 10_000 });
  });

  test("after success the success region has focus", async ({ page }) => {
    await page.route("**/api/lead", ok);
    await fill(page);
    await submit(page).click();
    await expect(page.getByRole("status").filter({ hasText: "You're on the list" })).toBeFocused({ timeout: 10_000 });
  });

  test("focus stays on the field while sending and inputs are not disabled", async ({ page }) => {
    await page.route("**/api/lead", async (r) => {
      await new Promise((res) => setTimeout(res, 1200));
      await ok(r);
    });
    await fill(page);
    const email = page.getByLabel("Email", { exact: true });
    await email.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#register [data-spinner]")).toBeVisible();
    await expect(email).toBeFocused();
    await expect(email).toHaveJSProperty("disabled", false);
    await expect(email).toHaveAttribute("readonly", "");
    await expect(page.locator("#register fieldset")).toHaveJSProperty("disabled", false);
    await expect(submit(page)).toBeDisabled();
  });
});
