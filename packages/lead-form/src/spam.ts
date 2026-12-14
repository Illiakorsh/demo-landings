export const MIN_FILL_MS = 3000;

export interface SpamSignals {
  /** Value of the hidden honeypot field. Humans never fill it. */
  honeypot?: unknown;
  /** Milliseconds between the form becoming interactive and submit, measured in the browser. */
  elapsedMs?: unknown;
}

export type SpamVerdict = "ok" | "honeypot" | "too-fast";

export function checkSpam({ honeypot, elapsedMs }: SpamSignals): SpamVerdict {
  if (typeof honeypot === "string" ? honeypot.trim() !== "" : honeypot != null && honeypot !== false) {
    return "honeypot";
  }
  if (typeof elapsedMs !== "number" || !Number.isFinite(elapsedMs) || elapsedMs < MIN_FILL_MS) {
    return "too-fast";
  }
  return "ok";
}
