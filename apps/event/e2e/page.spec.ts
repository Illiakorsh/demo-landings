import { expect, test, type Page } from "@playwright/test";

const DAY = 86_400_000;

function watchConsole(page: Page) {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") problems.push(`${m.type()}: ${m.text()}`);
  });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  return problems;
}

test.describe("structure (EVT-01)", () => {
  test("has every section in order, with one h1", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toContainText("Build and ship a real project in five days");
    await expect(page.locator("h1 mark")).toHaveText("five days");
    const ids = await page.$$eval("main > section[id]", (els) => els.map((e) => e.id));
    expect(ids).toEqual(["hero", "week", "audience", "programme", "mentors", "tickets", "faq", "register"]);
    await expect(page.locator(".tapes")).toBeAttached();
    // The marquee sits below the week plan, not in the hero.
    const [week, tapes, audience] = await Promise.all(
      ["#week", ".tapes", "#audience"].map(async (s) => (await page.locator(s).boundingBox())!.y),
    );
    expect(week!).toBeLessThan(tapes!);
    expect(tapes!).toBeLessThan(audience!);
    await expect(page.locator("#hero .tapes")).toHaveCount(0);
  });

  test("hero facts, five-day plan with Friday highlighted, mentors and prices", async ({ page }) => {
    await page.goto("/");
    const facts = page.locator(".facts");
    for (const t of ["Format", "Length", "Group", "Price", "From $249"]) await expect(facts).toContainText(t);
    await expect(page.locator("#week li")).toHaveCount(5);
    await expect(page.locator("#week li.fri")).toContainText("Demo day");
    await expect(page.locator("#programme li[data-day]")).toHaveCount(5);
    await expect(page.locator("#mentors li")).toHaveCount(4);
    for (const p of ["$249", "$449", "$649"]) await expect(page.locator("#tickets")).toContainText(p);
    await expect(page.locator("#faq details").first()).toBeVisible();
  });

  test("the page is plain light: white background, black text, yellow accent tokens", async ({ page }) => {
    await page.goto("/");
    const t = await page.evaluate(() => {
      const s = getComputedStyle(document.documentElement);
      return ["--color-bg", "--color-fg", "--color-accent", "--font-display"].map((v) => s.getPropertyValue(v).trim());
    });
    expect(t[0]!.toLowerCase()).toMatch(/^#(fff|ffffff)$/);
    expect(t[2]!.toLowerCase()).toMatch(/^#(fc0|ffcc00)$/);
    expect(t[1]).toBeTruthy();
    expect(t[3]).toMatch(/Bricolage|bricolage/);
  });
});

test.describe("countdown (EVT-03, EVT-04)", () => {
  test("data-cohort-start is a Monday 00:00 UTC at least 21 days away", async ({ page }) => {
    await page.goto("/");
    const iso = await page.locator("#timer").getAttribute("data-cohort-start");
    expect(iso).toMatch(/^\d{4}-\d{2}-\d{2}T00:00:00\.000Z$/);
    const start = Date.parse(iso!);
    expect(new Date(start).getUTCDay()).toBe(1);
    expect(start - Date.now()).toBeGreaterThanOrEqual(21 * DAY - 5000);
  });

  test("ticks every second and shows the cohort date", async ({ page }) => {
    await page.goto("/");
    const secs = page.locator('#timer [data-unit="s"]');
    await expect(secs).toHaveText(/^\d\d$/);
    const first = await secs.textContent();
    await expect(secs).not.toHaveText(first!, { timeout: 3000 });
    await expect(page.locator("#timer-date")).toHaveText(/^(Mon) \d{1,2} [A-Z][a-z]{2}$/);
    await expect(page.locator("#timer-sr")).toContainText(/^Cohort 07 starts Monday \d{1,2} \w+ \d{4} at 00:00 UTC\.$/);
    const days = Number(await page.locator('#timer [data-unit="d"]').textContent());
    expect(days).toBeGreaterThanOrEqual(20);
    expect(days).toBeLessThanOrEqual(28);
  });

  test("no hydration errors or console noise, even when the browser clock differs from the server's", async ({ browser }) => {
    for (const clock of [undefined, new Date("2031-06-15T23:59:58Z")]) {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      const problems = watchConsole(page);
      if (clock) await page.clock.install({ time: clock });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await expect(page.locator('#timer [data-unit="s"]')).toHaveText(/^\d\d$/);
      expect(problems, `clock ${clock?.toISOString() ?? "real"}`).toEqual([]);
      await ctx.close();
    }
  });

  test("a visitor with a skewed clock still sees the server's start date, with no hydration errors", async ({ browser, request }) => {
    const html = await (await request.get("/")).text();
    const serverIso = /data-cohort-start="([^"]+)"/.exec(html)![1]!;
    for (const skew of [10 * DAY, 60 * DAY]) {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      const problems = watchConsole(page);
      await page.clock.install({ time: new Date(Date.now() + skew) });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await expect(page.locator("#timer")).toHaveAttribute("data-cohort-start", serverIso);
      const long = await page.locator("#timer-sr").textContent();
      const d = new Date(serverIso);
      expect(long).toContain(`${d.getUTCDate()}`);
      await expect(page.locator("#timer-date")).toHaveText(/^Mon \d{1,2} [A-Z][a-z]{2}$/);
      // Never negative, whatever the clock says; +60 d is past the start, so everything is zero-safe.
      for (const u of ["d", "h", "m", "s"]) await expect(page.locator(`#timer [data-unit="${u}"]`)).toHaveText(/^\d\d$/);
      if (skew > 28 * DAY) await expect(page.locator('#timer [data-unit="d"]')).toHaveText("00");
      expect(problems, `skew ${skew / DAY} d`).toEqual([]);
      await ctx.close();
    }
  });

  test("home is statically served with hourly revalidation", async ({ request }) => {
    const res = await request.get("/");
    expect(res.headers()["cache-control"] ?? "").toMatch(/s-maxage=3600/);
  });
});

test.describe("marquee (EVT-05)", () => {
  test("two tapes (black and yellow) move; the button pauses and resumes them", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".tape")).toHaveCount(2);
    const track = page.locator(".tape__track").first();
    const state = () => track.evaluate((el) => getComputedStyle(el).animationPlayState);
    expect(await state()).toBe("running");
    await page.getByRole("button", { name: "Pause moving tapes" }).click();
    expect(await state()).toBe("paused");
    await page.getByRole("button", { name: "Play moving tapes" }).click();
    await expect(page.getByRole("button", { name: "Pause moving tapes" })).toBeVisible();
    expect(await state()).toBe("running");
  });

  test("with reduced motion the tape is static, readable text and the button is gone", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(page.locator(".tape__loop-copy").first()).toBeHidden();
    await expect(page.locator(".tape-toggle")).toBeHidden();
    const anim = await page.locator(".tape__track").first().evaluate((el) => getComputedStyle(el).animationName);
    expect(anim).toBe("none");
    for (const text of ["Seats capped at 40", "Mentor code review with Live tickets", "Demo day on Friday"]) {
      await expect(page.locator(".tapes").getByText(text).first()).toBeVisible();
    }
    // A3: the old claim was untrue for the Standard ticket and must not come back anywhere on the page.
    await expect(page.locator("body")).not.toContainText("Code review on every pull request");
    await expect(page.locator("#week")).not.toContainText("Every pull request gets a code review");
    await expect(page.locator("#week")).toContainText("Live + code review tickets get written reviews");
    // Nothing is cut off horizontally inside the tape (it wraps instead of clipping).
    const clipped = await page.$$eval(".tape ul", (els) => els.some((e) => e.scrollWidth > e.clientWidth + 1));
    expect(clipped).toBe(false);
    await ctx.close();
  });
});

test.describe("tickets (EVT-02)", () => {
  for (const [ticket, price] of [
    ["Standard", "$249"],
    ["Live + code review", "$449"],
    ["Team of 3", "$649"],
  ] as const) {
    test(`choosing "${ticket}" scrolls to the form with it preselected`, async ({ page }) => {
      await page.goto("/");
      const row = page.locator("#tickets .ticket-list > li").filter({ has: page.getByRole("heading", { name: ticket, exact: true }) });
      await expect(row).toContainText(price);
      await row.getByRole("link", { name: new RegExp(`Choose ${ticket.replace("+", "\\+")}`) }).click();
      await expect(page.getByRole("radio", { name: new RegExp(`^${ticket.replace("+", "\\+")}`) })).toBeChecked();
      await expect(page).toHaveURL(/#register$/);
      await expect(page.locator("#register")).toBeInViewport({ ratio: 0.2 });
    });
  }
});

test.describe("Open Graph image (SEO-03)", () => {
  test("renders a 1200x630 PNG with 200", async ({ request }) => {
    const res = await request.get("/opengraph-image");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
    const png = await res.body();
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
  });
});
