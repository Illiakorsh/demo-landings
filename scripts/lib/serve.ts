import { spawn, type ChildProcess } from "node:child_process";

/** Start `pnpm start` for an app and resolve once it answers on the port. */
export async function startApp(appDir: string, port: number, env: NodeJS.ProcessEnv): Promise<() => void> {
  const child: ChildProcess = spawn("pnpm", ["start"], { cwd: appDir, env, stdio: "ignore", detached: true });
  const stop = () => {
    try {
      if (child.pid) process.kill(-child.pid, "SIGTERM");
    } catch {
      /* already gone */
    }
  };
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://localhost:${port}/`);
      if (res.ok) return stop;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  stop();
  throw new Error(`app in ${appDir} did not start on port ${port}`);
}

/** Env for local runs: never reach real Telegram/Upstash. */
export function isolatedEnv(): NodeJS.ProcessEnv {
  return {
    ...process.env,
    TELEGRAM_BOT_TOKEN: "",
    TELEGRAM_CHAT_ID: "",
    UPSTASH_REDIS_REST_URL: "",
    UPSTASH_REDIS_REST_TOKEN: "",
  };
}
