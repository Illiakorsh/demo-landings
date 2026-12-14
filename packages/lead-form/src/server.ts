import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { earliestToday, pastDateErrors } from "./dates";
import { formatLeadMessage } from "./message";
import { MESSAGES, type LeadErrorCode, type LeadResponse } from "./protocol";
import { RATE_LIMIT, createRateLimiter, type RateLimiter, type RemoteLimiter } from "./rate-limit";
import { parseLead } from "./schemas";
import type { SiteId } from "./sites";
import { checkSpam } from "./spam";
import { sendTelegramMessage } from "./telegram";

export { createMemoryLimiter, RATE_LIMIT } from "./rate-limit";
export { assertProductionEnv } from "./build-check";
export { sendTelegramMessage } from "./telegram";

const MAX_BODY_BYTES = 16 * 1024;

type Env = Record<string, string | undefined>;
interface Logger {
  info(msg: string): void;
  warn(msg: string): void;
  error(msg: string): void;
}

interface HandlerOptions {
  site: SiteId;
  env?: Env;
  fetch?: typeof fetch;
  limiter?: RateLimiter;
  log?: Logger;
  now?: () => Date;
}

function createUpstashLimiter(env: Env, site: SiteId): RemoteLimiter | undefined {
  const url = env.UPSTASH_REDIS_REST_URL?.trim();
  const token = env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return undefined;
  return new Ratelimit({
    redis: new Redis({ url, token }),
    limiter: Ratelimit.slidingWindow(RATE_LIMIT.max, "10 m"),
    prefix: `demo-landings:lead:${site}`,
    timeout: 1500,
  });
}

const respond = (status: number, body: LeadResponse, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { "cache-control": "no-store", ...headers } });

const fail = (status: number, error: LeadErrorCode, extra: Partial<LeadResponse> = {}, headers?: Record<string, string>) =>
  respond(status, { ok: false, error, message: MESSAGES[error], ...extra } as LeadResponse, headers);

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || req.headers.get("x-real-ip")?.trim() || "unknown";
}

function safePageUrl(value: unknown): string | undefined {
  if (typeof value !== "string" || value.length > 2048) return undefined;
  try {
    const u = new URL(value);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : undefined;
  } catch {
    return undefined;
  }
}

const shortString = (value: unknown, max: number) =>
  typeof value === "string" && value.trim() ? value.trim().slice(0, max) : undefined;

export function createLeadHandler({
  site,
  env = process.env,
  fetch: f = fetch,
  limiter,
  log = console,
  now = () => new Date(),
}: HandlerOptions) {
  const rateLimiter =
    limiter ??
    createRateLimiter({
      remote: createUpstashLimiter(env, site),
      onFallback: (e) => log.warn(`[lead:${site}] rate limit fell back to memory: ${e instanceof Error ? e.message : e}`),
    });

  return async function handle(req: Request): Promise<Response> {
    if (req.method !== "POST") return fail(405, "bad-request", {}, { allow: "POST" });

    const raw = await req.text();
    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return fail(413, "bad-request");
    let body: Record<string, unknown>;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
      body = parsed as Record<string, unknown>;
    } catch {
      return fail(400, "bad-request");
    }

    const verdict = checkSpam({ honeypot: body.honeypot, elapsedMs: body.elapsedMs });
    if (verdict === "honeypot") {
      log.info(`[lead:${site}] honeypot hit ignored`);
      return respond(200, { ok: true });
    }
    if (verdict === "too-fast") return fail(400, "too-fast");

    const parsed = parseLead(site, body.fields);
    if (!parsed.ok) return fail(422, "invalid", { fieldErrors: parsed.fieldErrors });
    const past = pastDateErrors(parsed.data, earliestToday(now()));
    if (past) return fail(422, "invalid", { fieldErrors: past });

    const limit = await rateLimiter.limit(`${site}:${clientIp(req)}`);
    if (!limit.success) {
      const retry = Math.max(1, Math.ceil((limit.reset - now().getTime()) / 1000));
      return fail(429, "rate-limited", {}, { "retry-after": String(retry) });
    }

    const token = env.TELEGRAM_BOT_TOKEN?.trim();
    const chatId = env.TELEGRAM_CHAT_ID?.trim();
    if (!token && !chatId) {
      if (env.VERCEL_ENV === "production") {
        log.error(`[lead:${site}] Telegram not configured in production`);
        return fail(500, "delivery-failed");
      }
      log.warn(`[lead:${site}] Telegram not configured — lead accepted but not delivered`);
      return respond(200, { ok: true });
    }
    if (!token || !chatId) {
      log.error(`[lead:${site}] Telegram partially configured: ${!token ? "TELEGRAM_BOT_TOKEN" : "TELEGRAM_CHAT_ID"} missing`);
      return fail(500, "delivery-failed");
    }

    const text = formatLeadMessage(site, parsed.data, {
      pageUrl: safePageUrl(body.pageUrl),
      locale: shortString(body.locale, 35),
      country: shortString(req.headers.get("x-vercel-ip-country"), 8),
      receivedAt: now(),
    });

    try {
      await sendTelegramMessage({ token, chatId, text, fetch: f });
    } catch (err) {
      log.error(`[lead:${site}] ${err instanceof Error ? err.message : "Telegram delivery failed"}`);
      return fail(502, "delivery-failed");
    }
    return respond(200, { ok: true });
  };
}
