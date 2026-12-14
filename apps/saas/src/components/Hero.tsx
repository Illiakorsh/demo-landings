import { PlanLink } from "./PlanLink";
import { Dashboard } from "./Dashboard";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-grid">
        <div className="copy">
          <h1 id="hero-title">Know which release moved the numbers.</h1>
          <p className="lede">
            Tracelane records every product event, then lines it up against your deploys. Funnels, retention and live events in one
            place, set up in an afternoon.
          </p>
          <div className="ctas">
            <PlanLink plan="Free" className="btn btn-primary">
              Start free
            </PlanLink>
            <a className="btn btn-ghost" href="#demo">
              Book a demo
            </a>
          </div>
          <dl className="proof">
            <div>
              <dt>events free each month</dt>
              <dd>1M</dd>
            </div>
            <div>
              <dt>from event to chart</dt>
              <dd>&lt;4 s</dd>
            </div>
            <div>
              <dt>SDK size, gzipped</dt>
              <dd>6.2 kB</dd>
            </div>
          </dl>
        </div>
        <Dashboard />
      </div>
    </section>
  );
}
