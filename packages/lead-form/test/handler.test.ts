import { describe, expect, it, vi } from "vitest";
import { createLeadHandler, createMemoryLimiter, RATE_LIMIT } from "../src/server";

const TOKEN = "123456:SUPER-SECRET-TOKEN";
const fullEnv = { TELEGRAM_BOT_TOKEN: TOKEN, TELEGRAM_CHAT_ID: "-100200" };

const validBody = {
  fields: { name: "Ada", email: "ada@acme.dev", ticket: "Standard" },
  honeypot: "",
  elapsedMs: 8000,
  locale: "en-US",
  pageUrl: "https://shipwright.vercel.app/#register",
};

function req(body: unknown, headers: Record<string, string> = {}) {
  return new Request("http://localhost/api/lead", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": "1.2.3.4", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function setup(opts: { env?: Record<string, string | undefined>; fetchImpl?: typeof fetch } = {}) {
  const fetchMock =
    opts.fetchImpl ?? (vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 })) as unknown as typeof fetch);
  const log = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
  const handler = createLeadHandler({
    site: "event",
    env: opts.env ?? fullEnv,
    fetch: fetchMock,
    log,
    limiter: createMemoryLimiter(RATE_LIMIT),
    now: () => new Date("2026-12-14T10:00:00Z"),
  });
  return { handler, fetchMock: fetchMock as unknown as ReturnType<typeof vi.fn>, log };
}

const json = async (r: Response) => (await r.json()) as Record<string, unknown>;

describe("handler: happy path (TG-01, TG-02)", () => {
  it("sends one HTML message to the configured chat and returns ok", async () => {
    const { handler, fetchMock } = setup();
    const res = await handler(req(validBody, { "x-vercel-ip-country": "DE" }));
    expect(res.status).toBe(200);
    expect(await json(res)).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toBe(`https://api.telegram.org/bot${TOKEN}/sendMessage`);
    const payload = JSON.parse(init.body);
    expect(payload).toMatchObject({ chat_id: "-100200", parse_mode: "HTML" });
    expect(payload.text).toContain("[Event] Shipwright Sprint");
    expect(payload.text).toContain("DE");
    expect(payload.text).toContain("en-US");
    expect(payload.text).toContain("https://shipwright.vercel.app/#register");
  });
});

describe("handler: validation (FORM-01)", () => {
  it("returns 422 with field errors and sends nothing", async () => {
    const { handler, fetchMock } = setup();
    const res = await handler(req({ ...validBody, fields: { name: "", email: "x", ticket: "VIP" } }));
    expect(res.status).toBe(422);
    const body = await json(res);
    expect(body.ok).toBe(false);
    expect(Object.keys(body.fieldErrors as object).sort()).toEqual(["email", "name", "ticket"]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects non-JSON and non-POST requests", async () => {
    const { handler } = setup();
    expect((await handler(req("not json"))).status).toBe(400);
    expect((await handler(new Request("http://localhost/api/lead"))).status).toBe(405);
  });

  it("rejects oversized bodies", async () => {
    const { handler } = setup();
    const res = await handler(req({ ...validBody, pad: "x".repeat(40_000) }));
    expect(res.status).toBe(413);
  });

  it("ignores a non-http page URL rather than forwarding it", async () => {
    const { handler, fetchMock } = setup();
    await handler(req({ ...validBody, pageUrl: "javascript:alert(1)" }));
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body).text).not.toContain("javascript:");
  });
});

describe("handler: spam (SPAM-01..03)", () => {
  it("SPAM-01 fakes success for honeypot hits and sends nothing", async () => {
    const { handler, fetchMock } = setup();
    const res = await handler(req({ ...validBody, honeypot: "https://spam" }));
    expect(res.status).toBe(200);
    expect(await json(res)).toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("SPAM-02 rejects a too-fast submit with a retryable error", async () => {
    const { handler, fetchMock } = setup();
    const res = await handler(req({ ...validBody, elapsedMs: 900 }));
    expect(res.status).toBe(400);
    const body = await json(res);
    expect(body).toMatchObject({ ok: false, error: "too-fast" });
    expect(typeof body.message).toBe("string");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("SPAM-03 answers 429 on the 6th lead from one IP within 10 minutes", async () => {
    const { handler, fetchMock } = setup();
    for (let i = 0; i < 5; i++) expect((await handler(req(validBody))).status).toBe(200);
    const res = await handler(req(validBody));
    expect(res.status).toBe(429);
    const body = await json(res);
    expect(body).toMatchObject({ ok: false, error: "rate-limited" });
    expect(String(body.message)).toMatch(/too many/i);
    expect(res.headers.get("retry-after")).toMatch(/^\d+$/);
    expect(fetchMock).toHaveBeenCalledTimes(5);
    expect((await handler(req(validBody, { "x-forwarded-for": "9.9.9.9" }))).status).toBe(200);
  });
});

describe("handler: env behaviour (TG-04, TG-05)", () => {
  it("TG-04 without any Telegram vars outside production: success + log line, no request", async () => {
    const { handler, fetchMock, log } = setup({ env: { VERCEL_ENV: "preview" } });
    const res = await handler(req(validBody));
    expect(res.status).toBe(200);
    expect((await json(res)).ok).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(log.warn).toHaveBeenCalledWith(expect.stringContaining("Telegram not configured"));
  });

  it("TG-04 does NOT fake success in production even if vars are missing", async () => {
    const { handler } = setup({ env: { VERCEL_ENV: "production" } });
    const res = await handler(req(validBody));
    expect(res.status).toBeGreaterThanOrEqual(500);
    expect((await json(res)).ok).toBe(false);
  });

  it("TG-05 one variable set but not the other is a real error", async () => {
    const { handler, fetchMock } = setup({ env: { TELEGRAM_BOT_TOKEN: TOKEN } });
    const res = await handler(req(validBody));
    expect(res.status).toBeGreaterThanOrEqual(500);
    expect(await json(res)).toMatchObject({ ok: false, error: "delivery-failed" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("TG-05 Telegram API error is shown as an error", async () => {
    const failing = vi.fn(async () => new Response(JSON.stringify({ ok: false, description: "Bad Request: chat not found" }), { status: 400 }));
    const { handler } = setup({ fetchImpl: failing as unknown as typeof fetch });
    const res = await handler(req(validBody));
    expect(res.status).toBe(502);
    expect(await json(res)).toMatchObject({ ok: false, error: "delivery-failed" });
  });

  it("TG-05 network failure and timeout are shown as errors", async () => {
    const network = vi.fn(async () => {
      throw new TypeError(`fetch failed for https://api.telegram.org/bot${TOKEN}/sendMessage`);
    });
    const { handler, log } = setup({ fetchImpl: network as unknown as typeof fetch });
    const res = await handler(req(validBody));
    expect(res.status).toBe(502);
    // TG-06: the token never reaches logs or the response
    const logged = JSON.stringify([log.info.mock.calls, log.warn.mock.calls, log.error.mock.calls]);
    expect(logged).not.toContain("SUPER-SECRET");
    expect(JSON.stringify(await json(res))).not.toContain("SUPER-SECRET");
  });

  it("TG-05 aborts after 8 seconds", async () => {
    vi.useFakeTimers();
    const hanging = vi.fn(
      (_u: string, init: RequestInit) =>
        new Promise<Response>((_, reject) => init.signal?.addEventListener("abort", () => reject(init.signal?.reason))),
    );
    const { handler } = setup({ fetchImpl: hanging as unknown as typeof fetch });
    const pending = handler(req(validBody));
    await vi.advanceTimersByTimeAsync(7_999);
    let settled = false;
    void pending.then(() => (settled = true));
    await Promise.resolve();
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(2);
    const res = await pending;
    expect(res.status).toBe(502);
    vi.useRealTimers();
  });
});
