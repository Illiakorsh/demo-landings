"use client";

import { useSyncExternalStore } from "react";
import { countdownParts, formatCohortDate } from "./cohort";

function subscribe(onTick: () => void) {
  const id = setInterval(onTick, 1000);
  return () => clearInterval(id);
}
const clientSnapshot = (): number | null => Math.floor(Date.now() / 1000);
// Server and the hydration pass see `null`, so the first client render equals the server HTML (EVT-04).
const serverSnapshot = (): number | null => null;

/**
 * Cohort start and the ticking countdown.
 * The start is always the server-supplied ISO (EVT-03/04): every visitor sees the same date, and the page
 * revalidates hourly, so a cached value is at most an hour stale. The browser clock only drives the remaining
 * time; if it says the start is already past (or less than 21 days away) the date is kept and the digits clamp to zero.
 */
export function useCohort(serverStartIso: string) {
  const nowSec = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const startMs = Date.parse(serverStartIso);
  return {
    ready: nowSec !== null,
    startMs,
    iso: serverStartIso,
    label: formatCohortDate(startMs),
    parts: nowSec === null ? null : countdownParts(startMs, nowSec * 1000),
  };
}
