import { describe, expect, it } from "vitest";
import { COHORT_START_HOUR_UTC, cohortStart, countdownParts } from "@/lib/cohort";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const utc = (iso: string) => Date.parse(iso);
const iso = (ms: number) => new Date(ms).toISOString();

/** The class is live at 10:00 UTC, so the cohort starts then, not at midnight (EVT-03). */
describe("cohort starts at 10:00 UTC on a Monday", () => {
  it("uses 10 as the start hour", () => {
    expect(COHORT_START_HOUR_UTC).toBe(10);
  });

  it("is always a Monday 10:00:00.000 UTC", () => {
    const from = utc("2029-01-01T00:00:00Z");
    for (let t = from; t < from + 400 * DAY; t += 5 * HOUR + 1234) {
      const d = new Date(cohortStart(t));
      expect([d.getUTCDay(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds(), d.getUTCMilliseconds()]).toEqual([1, 10, 0, 0, 0]);
    }
  });

  it("is never less than 21 days and less than 28 days away", () => {
    const from = utc("2029-01-01T00:00:00Z");
    for (let t = from; t < from + 730 * DAY; t += 5 * HOUR + 1234) {
      const left = cohortStart(t) - t;
      expect(left).toBeGreaterThanOrEqual(21 * DAY);
      expect(left).toBeLessThan(28 * DAY);
    }
  });

  it("from Tuesday 2030-01-01 picks Monday 2030-01-28 at 10:00", () => {
    expect(iso(cohortStart(utc("2030-01-01T00:00:00Z")))).toBe("2030-01-28T10:00:00.000Z");
  });

  it("exactly 21 days before a Monday 10:00 still picks that Monday", () => {
    const monday10 = utc("2030-01-28T10:00:00.000Z");
    expect(cohortStart(monday10 - 21 * DAY)).toBe(monday10);
  });

  it("one millisecond later it jumps a whole week", () => {
    const monday10 = utc("2030-01-28T10:00:00.000Z");
    expect(cohortStart(monday10 - 21 * DAY + 1)).toBe(monday10 + 7 * DAY);
  });

  it("on a Monday before 10:00 the 21-day horizon still lands on the Monday three weeks on", () => {
    const monday = utc("2030-01-07T00:00:00.000Z");
    expect(iso(cohortStart(monday))).toBe("2030-01-28T10:00:00.000Z");
    expect(iso(cohortStart(monday + 10 * HOUR))).toBe("2030-01-28T10:00:00.000Z");
    expect(iso(cohortStart(monday + 10 * HOUR + 1))).toBe("2030-02-04T10:00:00.000Z");
  });

  it("ignores the local time zone", () => {
    // 2030-01-07T09:30-05:00 = 2030-01-07T14:30Z, a Monday afternoon in UTC
    expect(iso(cohortStart(Date.parse("2030-01-07T09:30:00-05:00")))).toBe("2030-02-04T10:00:00.000Z");
  });

  it("works across a year end and a leap day", () => {
    expect(iso(cohortStart(utc("2027-12-20T10:00:00Z")))).toBe("2028-01-10T10:00:00.000Z");
    expect(iso(cohortStart(utc("2028-02-10T10:00:00Z")))).toBe("2028-03-06T10:00:00.000Z");
  });

  it("is not pinned to any one date: the nearest cohort moves with the clock", () => {
    expect(iso(cohortStart(utc("2026-12-15T12:00:00Z")))).toBe("2027-01-11T10:00:00.000Z");
    expect(iso(cohortStart(utc("2027-03-01T12:00:00Z")))).toBe("2027-03-29T10:00:00.000Z");
  });
});

describe("the countdown boundary on the cohort Monday", () => {
  const start = utc("2030-01-28T10:00:00.000Z");

  it("still counts down between 00:00 and 10:00 on that Monday", () => {
    expect(countdownParts(start, start - 10 * HOUR)).toEqual({ days: 0, hours: 10, minutes: 0, seconds: 0 });
    expect(countdownParts(start, start - 1000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 1 });
  });

  it("is at zero from 10:00 sharp", () => {
    expect(countdownParts(start, start)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
    expect(countdownParts(start, start + 1000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
});
