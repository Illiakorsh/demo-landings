import { defineConfig, devices } from "@playwright/test";

const CI = Boolean(process.env.CI);

/** Shared Playwright config: Chromium desktop 1440 + mobile 390 by default, WebKit on demand. */
export function definePlaywrightConfig({ port }: { port: number }) {
  const baseURL = `http://localhost:${port}`;
  return defineConfig({
    testDir: "./e2e",
    fullyParallel: true,
    forbidOnly: CI,
    retries: CI ? 1 : 0,
    reporter: CI ? [["github"], ["list"]] : "list",
    use: { baseURL, trace: "retain-on-failure" },
    projects: [
      { name: "chromium-desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
      { name: "chromium-mobile", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
      { name: "webkit-desktop", use: { ...devices["Desktop Safari"], viewport: { width: 1440, height: 900 } } },
      { name: "webkit-mobile", use: { ...devices["iPhone 14"] } },
    ],
    webServer: {
      command: "pnpm start",
      url: baseURL,
      reuseExistingServer: !CI,
      timeout: 90_000,
      // Tests never talk to real Telegram/Upstash, whatever the shell has exported.
      env: {
        TELEGRAM_BOT_TOKEN: "",
        TELEGRAM_CHAT_ID: "",
        UPSTASH_REDIS_REST_URL: "",
        UPSTASH_REDIS_REST_TOKEN: "",
      },
    },
  });
}
