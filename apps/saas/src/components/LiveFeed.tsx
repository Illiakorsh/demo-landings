"use client";

import { useEffect, useState } from "react";

interface Row {
  key: number;
  t: string;
  e: string;
  p: string;
  fresh?: boolean;
}

const POOL: ReadonlyArray<readonly [string, string]> = [
  ["viewed_pricing", "web"],
  ["started_trial", "android"],
  ["checkout_completed", "scale"],
  ["funnel_created", "web"],
  ["invited_teammate", "web"],
  ["release_tagged", "ci"],
  ["upgraded_plan", "team"],
];

const INITIAL: Row[] = [
  { key: -1, t: "14:02:51", e: "checkout_completed", p: "team" },
  { key: -2, t: "14:02:50", e: "invited_teammate", p: "web" },
  { key: -3, t: "14:02:50", e: "report_exported", p: "csv" },
  { key: -4, t: "14:02:49", e: "started_trial", p: "ios" },
  { key: -5, t: "14:02:48", e: "viewed_pricing", p: "web" },
  { key: -6, t: "14:02:48", e: "dashboard_shared", p: "slack" },
];

/** One new event every 2.6 s so the "Live" label is true. Static under prefers-reduced-motion. */
export function LiveFeed() {
  const [rows, setRows] = useState(INITIAL);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0;
    let s = 51;
    let m = 2;
    const id = setInterval(() => {
      s += 1 + (i % 2);
      if (s > 59) {
        s -= 60;
        m += 1;
      }
      const [e, p] = POOL[i % POOL.length]!;
      const row: Row = { key: i, t: `14:0${m}:${String(s).padStart(2, "0")}`, e, p, fresh: true };
      i += 1;
      setRows((prev) => [row, ...prev.slice(0, 5).map((r) => ({ ...r, fresh: false }))]);
    }, 2600);
    return () => clearInterval(id);
  }, []);

  return (
    <ul className="rows">
      {rows.map((r) => (
        <li key={r.key} className={r.fresh ? "new" : undefined}>
          <span className="t">{r.t}</span>
          <span className="e">{r.e}</span>
          <span className="p">{r.p}</span>
        </li>
      ))}
    </ul>
  );
}
