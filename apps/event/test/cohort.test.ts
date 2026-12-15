import { describe, expect, it } from "vitest";
import { COHORT_MIN_DAYS, cohortStart, countdownParts, formatCohortDate } from "@/lib/cohort";

const DAY = 86_400_000;
const utc = (iso: string) => Date.parse(iso);
const isMonday10Utc = (ms: number) => {
  const d = new Date(ms);
  return d.getUTCDay() === 1 && ms % DAY === 10 * 3600_000;
};

describe("cohortStart (EVT-03)", () => {
  it("is a Monday at 10:00 UTC", () => {
    expect(isMonday10Utc(cohortStart(utc("2030-01-01T12:34:56Z")))).toBe(true);
  });

  it("from a Tuesday picks the Monday after the 21-day mark", () => {
    // Tue 2030-01-01 + 21 d = Tue 2030-01-22 -> next Monday is 2030-01-28, at 10:00
    expect(new Date(cohortStart(utc("2030-01-01T00:00:00Z"))).toISOString()).toBe("2030-01-28T10:00:00.000Z");
  });

  it("exactly 21 days away counts: Monday 10:00 sharp gives Monday + 21 days", () => {
    const monday = utc("2030-01-07T10:00:00.000Z");
    expect(new Date(monday).getUTCDay()).toBe(1);
    expect(cohortStart(monday)).toBe(monday + 21 * DAY);
  });

  it("one millisecond after Monday 10:00 jumps a whole week", () => {
    const monday = utc("2030-01-07T10:00:00.000Z");
    expect(cohortStart(monday + 1)).toBe(monday + 28 * DAY);
  });

  it("Monday afternoon and Monday 23:59:59.999 both give the Monday 10:00 four weeks on", () => {
    const monday = utc("2030-01-07T10:00:00.000Z");
    expect(cohortStart(monday + 5 * 3600_000)).toBe(monday + 28 * DAY);
    expect(cohortStart(monday + 14 * 3600_000 - 1)).toBe(monday + 28 * DAY);
  });

  it("just before Monday 00:00 UTC (Sunday 23:59:59.999) still gives the Monday 10:00 about 21 days later", () => {
    const sunday = utc("2030-01-06T23:59:59.999Z");
    expect(cohortStart(sunday)).toBe(utc("2030-01-28T10:00:00.000Z"));
    expect(cohortStart(sunday) - sunday).toBeGreaterThanOrEqual(COHORT_MIN_DAYS * DAY);
  });

  it("ignores the local time zone: 23:30 in UTC-5 is already the next UTC day", () => {
    // 2030-01-06T23:30-05:00 = 2030-01-07T04:30Z (a Monday in UTC)
    const now = Date.parse("2030-01-06T23:30:00-05:00");
    expect(cohortStart(now)).toBe(utc("2030-01-28T10:00:00.000Z"));
  });

  it("works across a year end and a leap day", () => {
    expect(new Date(cohortStart(utc("2027-12-20T10:00:00Z"))).toISOString()).toBe("2028-01-10T10:00:00.000Z");
    expect(new Date(cohortStart(utc("2028-02-10T10:00:00Z"))).toISOString()).toBe("2028-03-06T10:00:00.000Z");
  });

  it("accepts a Date as well as a number", () => {
    const d = new Date("2030-01-01T00:00:00Z");
    expect(cohortStart(d)).toBe(cohortStart(d.getTime()));
  });

  it("for every hour over two years: Monday 10:00 UTC, 21 to <28 days ahead, so the timer never reaches zero", () => {
    const from = utc("2029-01-01T00:00:00Z");
    for (let t = from; t < from + 730 * DAY; t += 3600_000 * 7 + 1234) {
      const start = cohortStart(t);
      expect(isMonday10Utc(start)).toBe(true);
      expect(start - t).toBeGreaterThanOrEqual(COHORT_MIN_DAYS * DAY);
      expect(start - t).toBeLessThan((COHORT_MIN_DAYS + 7) * DAY);
    }
  });
});

describe("countdownParts", () => {
  it("splits the remaining time into days, hours, minutes, seconds", () => {
    const now = utc("2030-01-01T00:00:00Z");
    const start = now + 24 * DAY + 8 * 3600_000 + 5 * 60_000 + 9_000;
    expect(countdownParts(start, now)).toEqual({ days: 24, hours: 8, minutes: 5, seconds: 9 });
  });

  it("never goes below zero", () => {
    expect(countdownParts(1000, 5000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
});

describe("formatCohortDate", () => {
  it("is deterministic and independent of Intl", () => {
    const start = utc("2030-01-28T00:00:00Z");
    expect(formatCohortDate(start)).toEqual({ short: "Mon 28 Jan", long: "Monday 28 January 2030" });
  });
});
