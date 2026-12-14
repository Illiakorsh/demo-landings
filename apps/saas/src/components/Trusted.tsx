import { Reveal } from "./Reveal";

/** Fictional wordmarks, drawn as text and SVG in one muted tone. */
const MARKS = [
  { name: "Brightloom", node: <span className="wm wm-1">Brightloom</span> },
  {
    name: "Halden & Co",
    node: (
      <span className="wm wm-2">
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 16V2h3v5h8V2h3v14h-3v-6H5v6z" fill="currentColor" /></svg>
        Halden<i>&amp;Co</i>
      </span>
    ),
  },
  { name: "ORRIN LABS", node: <span className="wm wm-3">ORRIN<b>LABS</b></span> },
  {
    name: "Plumeline",
    node: (
      <span className="wm wm-4">
        <svg width="20" height="18" viewBox="0 0 20 18" aria-hidden="true"><path d="M1 15C6 15 6 3 11 3s3 12 8 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        plumeline
      </span>
    ),
  },
  { name: "Vantry", node: <span className="wm wm-5">Vantry</span> },
  {
    name: "Kestrel Foundry",
    node: (
      <span className="wm wm-6">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2.2" /><circle cx="8" cy="8" r="2" fill="currentColor" /></svg>
        Kestrel Foundry
      </span>
    ),
  },
];

export function Trusted() {
  return (
    <section id="trusted" className="trusted" aria-labelledby="trusted-title">
      <div className="wrap">
        <Reveal>
          <h2 id="trusted-title" className="trusted-h">Trusted by product teams that ship every week</h2>
        </Reveal>
        <ul className="marks">
          {MARKS.map((m) => (
            <li key={m.name} aria-label={m.name}>
              <span aria-hidden="true">{m.node}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
