/** Cohort timing rules (EVT-03). Pure functions: no clock, no Intl, no time zone, so server and browser agree. */

export const COHORT_MIN_DAYS = 21;
const DAY = 86_400_000;
const MONDAY = 1;

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/**
 * Start of the nearest cohort: the first Monday 00:00 UTC that is at least 21 full days after `now`.
 * It depends only on `now`, so everyone sees the same date and the remaining time is always >= 21 days.
 */
export function cohortStart(now: number | Date): number {
  const earliest = (typeof now === "number" ? now : now.getTime()) + COHORT_MIN_DAYS * DAY;
  let day = Math.ceil(earliest / DAY) * DAY; // first UTC midnight at or after `earliest`
  while (new Date(day).getUTCDay() !== MONDAY) day += DAY;
  return day;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function countdownParts(start: number, now: number): CountdownParts {
  const left = Math.max(0, start - now);
  return {
    days: Math.floor(left / DAY),
    hours: Math.floor(left / 3_600_000) % 24,
    minutes: Math.floor(left / 60_000) % 60,
    seconds: Math.floor(left / 1000) % 60,
  };
}

/** "Mon 28 Jan" and "Monday 28 January 2030", always in UTC and always English. */
export function formatCohortDate(start: number): { short: string; long: string } {
  const d = new Date(start);
  const weekday = WEEKDAYS[d.getUTCDay()]!;
  const month = MONTHS[d.getUTCMonth()]!;
  const date = d.getUTCDate();
  return {
    short: `${weekday.slice(0, 3)} ${date} ${month.slice(0, 3)}`,
    long: `${weekday} ${date} ${month} ${d.getUTCFullYear()}`,
  };
}

/** Start of the nearest cohort for the current moment. Call on the server (EVT-04). */
export function currentCohortStart(): number {
  return cohortStart(Date.now());
}
