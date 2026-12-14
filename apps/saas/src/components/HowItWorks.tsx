import { Reveal } from "./Reveal";

const STEPS = [
  {
    n: "01",
    title: "Install the SDK",
    body: "One package, no cookies and no consent banner. Events start flowing as soon as you call track.",
    code: "npm install @tracelane/sdk",
  },
  {
    n: "02",
    title: "Tag releases from CI",
    body: "Add one line to your deploy job. Every release becomes a marker with its notes attached.",
    code: "tracelane release tag v2.4 --env production",
  },
  {
    n: "03",
    title: "Read the overlay",
    body: "Open Overview. Each release is a line on the chart, and the funnels beside it show what changed after it shipped.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="section" aria-labelledby="how-title">
      <div className="wrap how">
        <Reveal className="sec-head">
          <h2 id="how-title">Live in an afternoon.</h2>
          <p>No tracking plan workshop, no data engineer. Three steps, and the first chart is usually up before lunch.</p>
        </Reveal>
        <ol className="steps">
          {STEPS.map((s) => (
            <li key={s.n}>
              <Reveal className="step-row">
                <span className="num step-n" aria-hidden="true">{s.n}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                  {s.code ? <pre className="code" tabIndex={0}><code>{s.code}</code></pre> : null}
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
