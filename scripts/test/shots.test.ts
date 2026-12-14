import { describe, expect, it } from "vitest";
import { SHOTS, screenshotClock } from "../lib/shots";

describe("ART-01 capture setup", () => {
  it("freezes the event clock 24 days 8 hours before the cohort start", () => {
    expect(screenshotClock("2027-01-11T00:00:00.000Z").toISOString()).toBe("2026-12-17T16:00:00.000Z");
  });

  it("rejects a missing or invalid cohort date", () => {
    expect(() => screenshotClock("soon")).toThrow(/cohort/i);
  });

  it("captures 1440 desktop and 390 mobile, viewport and full page", () => {
    expect(SHOTS.map((s) => [s.width, s.fullPage])).toEqual([
      [1440, false],
      [1440, true],
      [390, false],
      [390, true],
    ]);
  });
});
