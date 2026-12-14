export const PAST_DATE_MESSAGE = "Please pick today or a later date.";

const pad = (n: number) => String(n).padStart(2, "0");

/** Today on the visitor's own calendar, as `YYYY-MM-DD`. */
export const localToday = (now: Date) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

/**
 * The earliest date that is still "today" somewhere (UTC-12). The server does not know the visitor's
 * time zone, so it only refuses dates that have passed everywhere.
 */
export const earliestToday = (now: Date) => new Date(now.getTime() - 12 * 3_600_000).toISOString().slice(0, 10);

/**
 * Field errors for a preferred date before `today`. Kept out of the schema: the schema says what a
 * date looks like, this depends on the clock of whoever is checking.
 */
export function pastDateErrors(data: object, today: string): Record<string, string> | null {
  const date = (data as { preferredDate?: unknown }).preferredDate;
  return typeof date === "string" && date !== "" && date < today ? { preferredDate: PAST_DATE_MESSAGE } : null;
}
