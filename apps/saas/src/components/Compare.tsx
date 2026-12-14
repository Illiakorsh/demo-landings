import { Reveal } from "./Reveal";

type Cell = string | boolean;
const COLS = ["Free", "Team", "Scale", "Enterprise"] as const;
const ROWS: ReadonlyArray<{ group: string; rows: ReadonlyArray<[string, Cell, Cell, Cell, Cell]> }> = [
  {
    group: "Volume",
    rows: [
      ["Events per month", "1M", "10M", "100M", "Custom"],
      ["Projects", "1", "Unlimited", "Unlimited", "Unlimited"],
      ["History", "30 days", "12 months", "36 months", "Custom"],
    ],
  },
  {
    group: "Analysis",
    rows: [
      ["Funnels and retention", true, true, true, true],
      ["Release overlay", false, true, true, true],
      ["Saved views and sharing", false, true, true, true],
      ["Warehouse export", false, false, true, true],
    ],
  },
  {
    group: "Security and support",
    rows: [
      ["SAML single sign-on", false, false, true, true],
      ["Dedicated region", false, false, false, true],
      ["Uptime SLA", false, false, "99.9%", "99.95%"],
      ["Support", "Community", "Email", "Priority", "Named lead"],
    ],
  },
];

function Mark({ v }: { v: Cell }) {
  if (v === true)
    return (
      <>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.5 3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span className="sr-only">Included</span>
      </>
    );
  if (v === false)
    return (
      <>
        <span aria-hidden="true" className="no">&ndash;</span>
        <span className="sr-only">Not included</span>
      </>
    );
  return <span className="num">{v}</span>;
}

export function Compare() {
  return (
    <section id="compare" className="section" aria-labelledby="compare-title">
      <div className="wrap">
        <Reveal className="sec-head">
          <h2 id="compare-title">Compare plans, line by line.</h2>
        </Reveal>
        <div className="table-wrap" role="region" aria-label="Plan comparison table, scrolls sideways on small screens" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Feature</th>
                {COLS.map((c) => (
                  <th scope="col" key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            {ROWS.map((g) => (
              <tbody key={g.group}>
                <tr className="grp">
                  <th scope="colgroup" colSpan={5}>{g.group}</th>
                </tr>
                {g.rows.map(([label, ...cells]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {cells.map((c, i) => (
                      <td key={COLS[i]}><Mark v={c} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </div>
    </section>
  );
}
