import { LiveFeed } from "./LiveFeed";

const LINE =
  "M0 144 L49 133 L98 139 L148 122 L197 113 L246 126 L295 119 L345 91 L394 83 L443 87 L492 71 L542 61 L591 65 L640 47";

const STEPS = [
  { name: "viewed_pricing", val: "12,480", w: 100 },
  { name: "started_trial", val: "3,912 · 31.3%", w: 31.3 },
  { name: "invited_teammate", val: "1,604 · 41.0%", w: 12.9 },
  { name: "upgraded_plan", val: "538 · 33.5%", w: 4.3 },
];

/** The product window in the hero: HTML, CSS and SVG, no image. */
export function Dashboard() {
  return (
    <div
      className="app"
      data-testid="dashboard"
      role="img"
      aria-label="Tracelane dashboard: daily events rose from 210 thousand to 371 thousand over 14 days, with a jump after release v2.4. Funnel from pricing page to upgrade converts at 4.3 percent. A live feed lists incoming events."
    >
      <aside className="app-side" aria-hidden="true">
        <div className="ws">
          <span className="ws-dot">F</span>Ferncliff app
        </div>
        <ul className="side-list">
          <li className="on">Overview</li>
          <li>
            Events <span className="num">142</span>
          </li>
          <li>
            Funnels <span className="num">9</span>
          </li>
          <li>Retention</li>
          <li>
            Releases <span className="num">31</span>
          </li>
        </ul>
        <p className="side-h">Saved views</p>
        <ul className="side-list">
          <li>Trial to paid</li>
          <li>Onboarding v2</li>
          <li>Mobile checkout</li>
        </ul>
      </aside>

      <div className="app-main" aria-hidden="true">
        <div className="app-bar">
          <h2>Overview</h2>
          <div className="seg">
            <span>24h</span>
            <span>7d</span>
            <span className="on">14d</span>
            <span>90d</span>
          </div>
        </div>

        <div className="chart-block">
          <div className="chart-head">
            <span className="big">4,182,906</span>
            <span className="delta">+38.2%</span>
            <span className="chart-sub">events, last 14 days</span>
          </div>
          <div className="plot">
            <span className="y" style={{ top: "15%" }}>400k</span>
            <span className="y" style={{ top: "45%" }}>300k</span>
            <span className="y" style={{ top: "75%" }}>200k</span>
            <span className="rel-tag" style={{ left: "50%" }}>v2.4 onboarding list</span>
            <svg className="chart" viewBox="0 0 640 200" preserveAspectRatio="none" focusable="false">
              <defs>
                <linearGradient id="heroFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#ffb547" stopOpacity=".22" />
                  <stop offset="1" stopColor="#ffb547" stopOpacity="0" />
                </linearGradient>
              </defs>
              <line className="grid-l" x1="0" x2="640" y1="30" y2="30" />
              <line className="grid-l" x1="0" x2="640" y1="90" y2="90" />
              <line className="grid-l" x1="0" x2="640" y1="150" y2="150" />
              <path className="prev" d="M0 172 L49 168 L98 175 L148 162 L197 159 L246 166 L295 157 L345 160 L394 153 L443 156 L492 149 L542 151 L591 144 L640 146" />
              <path className="area" d={`${LINE} L640 200 L0 200 Z`} />
              <line className="rel-line" x1="320" x2="320" y1="0" y2="200" />
              <path className="line" pathLength={1} d={LINE} />
            </svg>
          </div>
          <div className="x">
            <span>Nov 30</span>
            <span>Dec 7</span>
            <span>Dec 13</span>
          </div>
        </div>

        <div className="lower">
          <div className="funnel">
            <div className="blk-h">
              <strong>Trial to paid</strong>
              <span className="num">4.3%</span>
            </div>
            {STEPS.map((s, i) => (
              <div className={`step${i > 0 ? " step-dim" : ""}`} key={s.name}>
                <span className="step-name">{s.name}</span>
                <span className="step-val">{s.val}</span>
                <span className="bar">
                  <i style={{ width: `${s.w}%` }} />
                </span>
              </div>
            ))}
          </div>
          <div className="feed">
            <div className="blk-h">
              <span className="live">Live</span>
              <span className="num">212/s</span>
            </div>
            <LiveFeed />
          </div>
        </div>
      </div>
    </div>
  );
}
