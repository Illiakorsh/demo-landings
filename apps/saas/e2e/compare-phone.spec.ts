import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("a phone shows two plans side by side and hints at the next one (Q-01)", async ({ page }) => {
  await page.goto("/");
  const wrap = (await page.locator("#compare .table-wrap").boundingBox())!;
  const head = async (i: number) => (await page.locator("#compare thead th").nth(i).boundingBox())!;
  const right = wrap.x + wrap.width;
  const free = await head(1);
  const team = await head(2);
  const scale = await head(3);
  expect(free.x + free.width).toBeLessThanOrEqual(right);
  expect(team.x + team.width).toBeLessThanOrEqual(right);
  expect(scale.x).toBeLessThan(right - 16);
});
