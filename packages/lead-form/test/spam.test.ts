import { describe, expect, it, vi } from "vitest";
import {
  MIN_FILL_MS,
  RATE_LIMIT,
  checkSpam,
  createMemoryLimiter,
  createRateLimiter,
} from "../src/index";

describe("SPAM-01 honeypot", () => {
  it("flags a filled hidden field", () => {
    expect(checkSpam({ honeypot: "http://spam.example", elapsedMs: 10_000 })).toBe("honeypot");
  });
  it("ignores an empty hidden field", () => {
    expect(checkSpam({ honeypot: "", elapsedMs: 10_000 })).toBe("ok");
    expect(checkSpam({ elapsedMs: 10_000 })).toBe("ok");
  });
  it("honeypot wins over timing", () => {
    expect(checkSpam({ honeypot: "x", elapsedMs: 10 })).toBe("honeypot");
  });
});

describe("SPAM-02 minimum fill time", () => {
  it("is 3 seconds", () => expect(MIN_FILL_MS).toBe(3000));
  it("rejects a form sent faster than 3 s", () => {
    expect(checkSpam({ elapsedMs: 2999 })).toBe("too-fast");
  });
  it("accepts exactly 3 s and more", () => {
    expect(checkSpam({ elapsedMs: 3000 })).toBe("ok");
  });
  it("treats missing or nonsense timing as too fast", () => {
    expect(checkSpam({})).toBe("too-fast");
    expect(checkSpam({ elapsedMs: "abc" as never })).toBe("too-fast");
    expect(checkSpam({ elapsedMs: -5 })).toBe("too-fast");
    expect(checkSpam({ elapsedMs: Number.NaN })).toBe("too-fast");
  });
});

describe("SPAM-03 rate limit: 5 per 10 minutes per IP per site", () => {
  it("has the spec values", () => {
    expect(RATE_LIMIT).toEqual({ max: 5, windowMs: 600_000 });
  });

  it("allows 5 and blocks the 6th, then frees up after the window", async () => {
    let now = 1_000_000;
    const limiter = createMemoryLimiter({ ...RATE_LIMIT, now: () => now });
    for (let i = 0; i < 5; i++) expect((await limiter.limit("dental:1.2.3.4")).success).toBe(true);
    const blocked = await limiter.limit("dental:1.2.3.4");
    expect(blocked.success).toBe(false);
    expect(blocked.reset).toBeGreaterThan(now);
    now += RATE_LIMIT.windowMs + 1;
    expect((await limiter.limit("dental:1.2.3.4")).success).toBe(true);
  });

  it("counts IPs and sites separately", async () => {
    const limiter = createMemoryLimiter(RATE_LIMIT);
    for (let i = 0; i < 5; i++) await limiter.limit("dental:1.1.1.1");
    expect((await limiter.limit("dental:1.1.1.1")).success).toBe(false);
    expect((await limiter.limit("dental:2.2.2.2")).success).toBe(true);
    expect((await limiter.limit("saas:1.1.1.1")).success).toBe(true);
  });
});

describe("SPAM-04 Upstash with in-memory fallback", () => {
  it("uses the remote limiter when it is configured", async () => {
    const remote = { limit: vi.fn().mockResolvedValue({ success: false, reset: 123, reason: undefined }) };
    const limiter = createRateLimiter({ remote });
    const r = await limiter.limit("event:9.9.9.9");
    expect(remote.limit).toHaveBeenCalledWith("event:9.9.9.9");
    expect(r).toMatchObject({ success: false, backend: "upstash" });
  });

  it("falls back to memory when Upstash throws", async () => {
    const remote = { limit: vi.fn().mockRejectedValue(new Error("ECONNRESET")) };
    const onFallback = vi.fn();
    const limiter = createRateLimiter({ remote, onFallback });
    const results = [];
    for (let i = 0; i < 6; i++) results.push(await limiter.limit("saas:5.5.5.5"));
    expect(results.map((r) => r.success)).toEqual([true, true, true, true, true, false]);
    expect(results.every((r) => r.backend === "memory")).toBe(true);
    expect(onFallback).toHaveBeenCalled();
  });

  it("falls back to memory when Upstash times out", async () => {
    const remote = { limit: vi.fn().mockResolvedValue({ success: true, reset: 0, reason: "timeout" }) };
    const limiter = createRateLimiter({ remote });
    expect((await limiter.limit("saas:6.6.6.6")).backend).toBe("memory");
  });

  it("uses memory when Upstash is not configured", async () => {
    const limiter = createRateLimiter({});
    expect((await limiter.limit("dental:7.7.7.7")).backend).toBe("memory");
  });
});
