/**
 * pnpm smoke:telegram
 * Sends one real test message per site with the owner's keys. Not part of automated tests.
 * Keys come from the environment or the root .env.local (never committed).
 */
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { formatLeadMessage, type LeadFields } from "@demo/lead-form";
import { sendTelegramMessage } from "@demo/lead-form/server";

const envFile = join(resolve(import.meta.dirname, ".."), ".env.local");
if (existsSync(envFile)) process.loadEnvFile(envFile);
const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
if (!token || !chatId) {
  console.error("Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID (environment or .env.local in the repo root).");
  process.exit(1);
}

const samples: { [S in keyof LeadFields]: LeadFields[S] } = {
  dental: { name: "Smoke Test", phone: "555-0142", service: "Whitening", consent: true, email: undefined, comment: "Escaping check: <b>&</b>" },
  saas: { name: "Smoke Test", email: "smoke@example.com", teamSize: "2–10", plan: "Team" },
  event: { name: "Smoke Test", email: "smoke@example.com", ticket: "Standard" },
};

let ok = true;
for (const site of Object.keys(samples) as (keyof LeadFields)[]) {
  const text = formatLeadMessage(site, samples[site] as never, {
    pageUrl: "https://example.com/smoke-test",
    locale: "en-US",
    country: "smoke",
    receivedAt: new Date(),
  });
  try {
    await sendTelegramMessage({ token, chatId, text: `🧪 smoke test\n${text}` });
    console.log(`✓ ${site}: delivered`);
  } catch (err) {
    ok = false;
    console.error(`✗ ${site}: ${err instanceof Error ? err.message : err}`);
  }
}
process.exit(ok ? 0 : 1);
