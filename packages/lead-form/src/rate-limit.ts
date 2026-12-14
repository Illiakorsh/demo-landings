export const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 } as const;

export interface LimitResult {
  success: boolean;
  /** Unix ms when the caller may try again. */
  reset: number;
  backend: "upstash" | "memory";
}

export interface RateLimiter {
  limit(key: string): Promise<LimitResult>;
}

/** Shape of @upstash/ratelimit's limit() we rely on. */
export interface RemoteLimiter {
  limit(key: string): Promise<{ success: boolean; reset: number; reason?: string | undefined }>;
}

interface MemoryOptions {
  max: number;
  windowMs: number;
  now?: () => number;
}

/** Sliding-log limiter. Per-process only: best effort on serverless. */
export function createMemoryLimiter({ max, windowMs, now = Date.now }: MemoryOptions): RateLimiter {
  const hits = new Map<string, number[]>();
  return {
    async limit(key) {
      const t = now();
      const recent = (hits.get(key) ?? []).filter((ts) => t - ts < windowMs);
      if (recent.length >= max) {
        hits.set(key, recent);
        return { success: false, reset: recent[0]! + windowMs, backend: "memory" };
      }
      recent.push(t);
      hits.set(key, recent);
      if (hits.size > 10_000) {
        // Bound memory: drop the oldest key.
        const first = hits.keys().next().value;
        if (first !== undefined) hits.delete(first);
      }
      return { success: true, reset: t + windowMs, backend: "memory" };
    },
  };
}

interface Options {
  remote?: RemoteLimiter | undefined;
  memory?: RateLimiter;
  onFallback?: (reason: unknown) => void;
}

export function createRateLimiter({ remote, memory = createMemoryLimiter(RATE_LIMIT), onFallback }: Options): RateLimiter {
  return {
    async limit(key) {
      if (remote) {
        try {
          const r = await remote.limit(key);
          if (r.reason !== "timeout") return { success: r.success, reset: r.reset, backend: "upstash" };
          onFallback?.(new Error("Upstash timeout"));
        } catch (err) {
          onFallback?.(err);
        }
      }
      return memory.limit(key);
    },
  };
}
