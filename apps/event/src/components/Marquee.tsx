"use client";

import { useState } from "react";
import { TAPE_BLACK, TAPE_YELLOW } from "@/lib/content";

function Items({ items, copy = false }: { items: string[]; copy?: boolean }) {
  // Each list is long enough to be wider than the widest screen, so the loop has no gap.
  return (
    <ul className={copy ? "tape__loop-copy" : undefined} aria-hidden={copy || undefined}>
      {[...items, ...items].map((t, i) => (
        <li key={i}>{t}</li>
      ))}
    </ul>
  );
}

/** EVT-01 running tape. Pausable (WCAG 2.2.2); with reduced motion it is static text (EVT-05, see CSS). */
export function Marquee() {
  const [paused, setPaused] = useState(false);
  return (
    <div className="tapes" role="region" aria-label="Highlights" data-paused={paused}>
      <div className="tape tape--black" aria-hidden="true">
        <div className="tape__track">
          <Items items={TAPE_BLACK} />
          <Items items={TAPE_BLACK} copy />
        </div>
      </div>
      <div className="tape tape--yellow" aria-hidden="true">
        <div className="tape__track">
          <Items items={TAPE_YELLOW} />
          <Items items={TAPE_YELLOW} copy />
        </div>
      </div>
      <button type="button" className="tape-toggle" onClick={() => setPaused((p) => !p)}>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          {paused ? (
            <path d="M4 2v12l10-6z" fill="currentColor" />
          ) : (
            <>
              <rect x="3" y="2" width="3.5" height="12" fill="currentColor" />
              <rect x="9.5" y="2" width="3.5" height="12" fill="currentColor" />
            </>
          )}
        </svg>
        <span aria-hidden="true">{paused ? "Play" : "Pause"}</span>
        <span className="sr-only">{paused ? "Play moving tapes" : "Pause moving tapes"}</span>
      </button>
      <ul className="sr-only">
        {[...TAPE_BLACK, ...TAPE_YELLOW].map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}
