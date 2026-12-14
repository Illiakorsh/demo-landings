import { Reveal } from "./Reveal";

export const FAQS: ReadonlyArray<{ q: string; a: string }> = [
  {
    q: "What counts as an event?",
    a: "Anything you send with track(): a page view, a click, a purchase. Releases tagged from CI and internal system events are free and never count against your volume.",
  },
  {
    q: "What happens if I go over my event limit?",
    a: "We keep collecting. You get an email at 80% and 100%, and a one-click upgrade. We never drop events or lock your dashboards mid-month.",
  },
  {
    q: "Do I need a cookie banner?",
    a: "No. The SDK sets no cookies and stores no personal identifiers unless you send them. You decide what a user ID looks like.",
  },
  {
    q: "How does the release overlay know about my deploys?",
    a: "One CLI call in your deploy job, or a webhook from your CI. Each call creates a release marker with a version, an environment and optional notes.",
  },
  {
    q: "Can I switch between monthly and yearly billing?",
    a: "Yes, at any time. Yearly billing is twelve months for the price of ten, so you save two months. Unused time is credited if you downgrade.",
  },
  {
    q: "Is this a real product?",
    a: "No. Tracelane is a fictional company built as a portfolio demo. The form on this page sends a message to the portfolio owner, not to a sales team.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="section" aria-labelledby="faq-title">
      <div className="wrap faq">
        <Reveal className="sec-head">
          <h2 id="faq-title">Questions, answered.</h2>
          <p>Something missing? Ask it in the demo form below.</p>
        </Reveal>
        <div className="faq-list">
          {FAQS.map((f) => (
            <details key={f.q}>
              <summary>
                <span>{f.q}</span>
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
