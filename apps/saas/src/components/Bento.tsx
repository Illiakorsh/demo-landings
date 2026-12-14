import { Reveal } from "./Reveal";

const RET = [
  [100, 62, 48, 41, 37, 35],
  [100, 58, 44, 38, 34, 0],
  [100, 64, 51, 45, 0, 0],
  [100, 60, 46, 0, 0, 0],
  [100, 66, 0, 0, 0, 0],
];

export function Bento() {
  return (
    <section id="product" className="section" aria-labelledby="product-title">
      <div className="wrap">
        <Reveal className="sec-head">
          <h2 id="product-title">Every number, next to the deploy that caused it.</h2>
          <p>Stop guessing in the weekly review. Tracelane keeps events and releases on one timeline, so the cause is on the chart.</p>
        </Reveal>

        <div className="bento">
          <Reveal className="cell c-overlay">
            <h3>Release overlay</h3>
            <p>Tag a deploy from CI and it lands on every chart as a vertical line. Nothing to annotate by hand.</p>
            <svg className="ov-chart" viewBox="0 0 560 210" role="img" aria-label="Line chart of daily sessions with three release markers: v2.2, v2.3 and v2.4. The line climbs after v2.4.">
              <g stroke="var(--line)">
                <line x1="0" x2="560" y1="40" y2="40" />
                <line x1="0" x2="560" y1="95" y2="95" />
                <line x1="0" x2="560" y1="150" y2="150" />
              </g>
              <g stroke="#9aa3ae" strokeDasharray="2 3">
                <line x1="110" x2="110" y1="14" y2="190" />
                <line x1="270" x2="270" y1="14" y2="190" />
                <line x1="410" x2="410" y1="14" y2="190" />
              </g>
              <path d="M0 150 L40 144 L80 148 L120 138 L160 142 L200 134 L240 138 L280 120 L320 100 L360 104 L400 92 L440 70 L480 58 L520 46 L560 36" fill="none" stroke="#ffb547" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
              <g fontFamily="var(--font-mono)" fontSize="11" fill="#9aa3ae">
                <text x="116" y="26">v2.2</text>
                <text x="276" y="26">v2.3</text>
                <text x="416" y="26" fill="#eceef1">v2.4</text>
                <text x="0" y="206">Dec 1</text>
                <text x="520" y="206">Dec 14</text>
              </g>
            </svg>
            <p className="kpi"><span className="num amber">+38.2%</span> daily events since v2.4</p>
          </Reveal>

          <Reveal className="cell c-funnel">
            <h3>Funnels that show where people stop</h3>
            <ul className="mini-funnel" aria-label="Trial to paid funnel">
              {[
                ["viewed_pricing", "12,480", 100],
                ["started_trial", "3,912", 31.3],
                ["upgraded_plan", "538", 4.3],
              ].map(([n, v, w]) => (
                <li key={n as string}>
                  <span className="num">{n}</span>
                  <span className="num dim">{v}</span>
                  <span className="bar"><i style={{ width: `${w}%` }} /></span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="cell c-ret">
            <h3>Retention by weekly cohort</h3>
            <div className="heat" role="img" aria-label="Retention grid: each weekly cohort keeps between 34 and 66 percent of users after week one.">
              {RET.flatMap((row, r) =>
                row.map((v, c) => (
                  <i key={`${r}-${c}`} style={{ opacity: v === 0 ? 0.06 : 0.12 + (v / 100) * 0.88 }} />
                )),
              )}
            </div>
          </Reveal>

          <Reveal className="cell c-code">
            <h3>Two lines to the first event</h3>
            <pre className="code" tabIndex={0}><code>{`import { track } from "@tracelane/sdk";

track("upgraded_plan", { plan: "team", seats: 8 });`}</code></pre>
            <p>Typed event names, batched and retried for you. Works in the browser, on the server and in React Native.</p>
          </Reveal>

          <Reveal className="cell c-stat">
            <span className="num big-n amber">&lt;4 s</span>
            <p>From a click in your product to a point on the chart.</p>
          </Reveal>

          <Reveal className="cell c-own">
            <h3>Your data stays yours</h3>
            <ul className="plain">
              <li><span className="num dim">CSV</span> Export any view in one click</li>
              <li><span className="num dim">API</span> Delete a person with one call</li>
              <li><span className="num dim">EU</span> Choose where events are stored</li>
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
