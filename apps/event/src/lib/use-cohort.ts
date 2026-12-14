"use client";

import { useSyncExternalStore } from "react";
import { cohortStart, countdownParts, formatCohortDate } from "./cohort";

function subscribe(onTick: () => void) {
  const id = setInterval(onTick, 1000);
  return () => clearInterval(id);
}
const clientSnapshot = (): number | null => Math.floor(Date.now() / 1000);
// Server and the hydration pass see `null`, so the first client render equals the server HTML (EVT-04).
const serverSnapshot = (): number | null => null;

/**
 * Cohort start and the ticking countdown.
 * Until the browser has hydrated, the start is the one the server computed and the digits are placeholders.
 * After that the start is derived from the browser clock with the same pure function, so a page that
 * has been cached for an hour can never show a start that is less than 21 days away.
 */
export function useCohort(serverStartIso: string) {
  const nowSec = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const startMs = nowSec === null ? Date.parse(serverStartIso) : cohortStart(nowSec * 1000);
  return {
    ready: nowSec !== null,
    startMs,
    iso: new Date(startMs).toISOString(),
    label: formatCohortDate(startMs),
    parts: nowSec === null ? null : countdownParts(startMs, nowSec * 1000),
  };
}
