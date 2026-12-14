import type { FieldErrors } from "./schemas";

/** Body the browser POSTs to /api/lead. */
export interface LeadRequestBody {
  fields: Record<string, unknown>;
  honeypot?: string;
  elapsedMs?: number;
  locale?: string;
  pageUrl?: string;
}

export type LeadErrorCode = "invalid" | "too-fast" | "rate-limited" | "delivery-failed" | "bad-request";

export type LeadResponse =
  | { ok: true }
  | { ok: false; error: LeadErrorCode; message: string; fieldErrors?: FieldErrors };

export const MESSAGES = {
  invalid: "Please check the highlighted fields.",
  "too-fast": "That was quick! Please take a second and try again.",
  "rate-limited": "Too many requests from your network. Please try again in a few minutes.",
  "delivery-failed": "We couldn't send your request. Please try again in a moment.",
  "bad-request": "Something went wrong with the form. Please reload the page and try again.",
  network: "You seem to be offline. Please check your connection and try again.",
} as const;
