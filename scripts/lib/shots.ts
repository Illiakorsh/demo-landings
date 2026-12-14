export const SHOTS = [
  { suffix: "1440", width: 1440, height: 900, fullPage: false, mobile: false },
  { suffix: "1440-full", width: 1440, height: 900, fullPage: true, mobile: false },
  { suffix: "390", width: 390, height: 844, fullPage: false, mobile: true },
  { suffix: "390-full", width: 390, height: 844, fullPage: true, mobile: true },
] as const;

const OFFSET_MS = (24 * 24 + 8) * 60 * 60 * 1000;

/** Browser clock for event screenshots: 24 d 8 h before the cohort starts, so the timer always reads the same. */
export function screenshotClock(cohortStartIso: string): Date {
  const t = Date.parse(cohortStartIso);
  if (Number.isNaN(t)) throw new Error(`invalid cohort start: ${cohortStartIso}`);
  return new Date(t - OFFSET_MS);
}
