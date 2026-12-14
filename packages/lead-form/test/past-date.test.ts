import { describe, expect, it, vi } from "vitest";
import { createLeadHandler, createMemoryLimiter, RATE_LIMIT } from "../src/server";

const fields = { name: "Ada", phone: "555-0199", service: "Fillings", consent: true };

/** The server clock is fixed at 2026-12-14 10:00 UTC. */
async function send(preferredDate: string) {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
  const handler = createLeadHandler({
    site: "dental",
    env: { TELEGRAM_BOT_TOKEN: "1:t", TELEGRAM_CHAT_ID: "2" },
    fetch: fetchMock as unknown as typeof fetch,
    log: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
    limiter: createMemoryLimiter(RATE_LIMIT),
    now: () => new Date("2026-12-14T10:00:00Z"),
  });
  const res = await handler(
    new Request("http://localhost/api/lead", {
      method: "POST",
      body: JSON.stringify({ fields: { ...fields, preferredDate }, honeypot: "", elapsedMs: 8000 }),
    }),
  );
  return { status: res.status, body: await res.json(), sent: fetchMock.mock.calls.length };
}

describe("handler: a visit cannot be asked for in the past (FORM-01)", () => {
  it("rejects a date that has passed everywhere on earth", async () => {
    const r = await send("2026-12-12");
    expect(r.status).toBe(422);
    expect(r.body.fieldErrors).toEqual({ preferredDate: "Please pick today or a later date." });
    expect(r.sent).toBe(0);
  });
  it("accepts today", async () => {
    expect((await send("2026-12-14")).status).toBe(200);
  });
  it("accepts yesterday in UTC, which is still today west of it", async () => {
    expect((await send("2026-12-13")).status).toBe(200);
  });
  it("accepts no date at all", async () => {
    expect((await send("")).status).toBe(200);
  });
});
