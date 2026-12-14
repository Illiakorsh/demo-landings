export const REQUIRED_PRODUCTION_ENV = [
  "TELEGRAM_BOT_TOKEN",
  "TELEGRAM_CHAT_ID",
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
] as const;

type Env = Record<string, string | undefined>;

export function missingProductionEnv(env: Env): string[] {
  return REQUIRED_PRODUCTION_ENV.filter((k) => !env[k]?.trim());
}

/** Call from next.config: fails a production build that lacks any required secret. */
export function assertProductionEnv(env: Env = process.env): void {
  if (env.VERCEL_ENV !== "production") return;
  const missing = missingProductionEnv(env);
  if (missing.length > 0) {
    throw new Error(
      `Production build stopped: missing environment variables: ${missing.join(", ")}. ` +
        "Add them in Vercel → Project → Settings → Environment Variables (Production).",
    );
  }
}
