"use client";

import { COHORT_START_HOUR_UTC } from "@/lib/cohort";
import { COHORT_LABEL } from "@/lib/content";
import { useCohort } from "@/lib/use-cohort";

const UNITS = [
  ["days", "d", "days"],
  ["hours", "h", "hours"],
  ["minutes", "m", "minutes"],
  ["seconds", "s", "seconds"],
] as const;

function Digits({ value }: { value: number | null }) {
  const text = value === null ? "--" : String(value).padStart(2, "0");
  return (
    <>
      {text.split("").map((c, i) => (
        <i key={i}>{c}</i>
      ))}
    </>
  );
}

export function Countdown({ startIso }: { startIso: string }) {
  const { iso, label, parts, started } = useCohort(startIso);
  return (
    <div className="ticket" id="timer" data-cohort-start={iso}>
      {started ? (
        <p className="ticket__top" role="status">
          This cohort has started. Reload the page for the next start date.
        </p>
      ) : (
        <>
        <p className="ticket__top">
          <span>{COHORT_LABEL} starts in</span>
          <span id="timer-date">{label.short}</span>
        </p>
        <p className="sr-only" id="timer-sr">
          {COHORT_LABEL} starts {label.long} at {String(COHORT_START_HOUR_UTC).padStart(2, "0")}:00 UTC.
        </p>
        <ul className="count" aria-hidden="true">
          {UNITS.map(([key, unit, text]) => (
            <li key={key}>
              <span className="num" data-unit={unit}>
                <Digits value={parts ? parts[key] : null} />
              </span>
              <small>{text}</small>
            </li>
          ))}
        </ul>
        </>
      )}
      <div className="stub">
        <span>Online, 10:00 to 13:00 UTC live</span>
        <span>
          From <strong>$249</strong>
        </span>
      </div>
    </div>
  );
}
