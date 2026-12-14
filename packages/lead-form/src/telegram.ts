export const TELEGRAM_TIMEOUT_MS = 8000;

export class TelegramError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TelegramError";
  }
}

interface SendOptions {
  token: string;
  chatId: string;
  text: string;
  fetch?: typeof fetch;
  timeoutMs?: number;
}

/** Sends one HTML message. Errors never contain the bot token. */
export async function sendTelegramMessage({
  token,
  chatId,
  text,
  fetch: f = fetch,
  timeoutMs = TELEGRAM_TIMEOUT_MS,
}: SendOptions): Promise<void> {
  const redact = (s: string) => s.split(token).join("<token>");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new TelegramError(`timeout after ${timeoutMs} ms`)), timeoutMs);
  try {
    const res = await f(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        link_preview_options: { is_disabled: true },
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      let description = "";
      try {
        description = String(((await res.json()) as { description?: unknown }).description ?? "");
      } catch {
        /* non-JSON body */
      }
      throw new TelegramError(redact(`Telegram API ${res.status}${description ? `: ${description}` : ""}`));
    }
  } catch (err) {
    if (err instanceof TelegramError) throw err;
    const msg = err instanceof Error ? err.message : String(err);
    throw new TelegramError(redact(`Telegram request failed: ${msg}`));
  } finally {
    clearTimeout(timer);
  }
}
