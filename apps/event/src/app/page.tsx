import type { Metadata } from "next";
import { Countdown } from "@/components/Countdown";
import { Marquee } from "@/components/Marquee";
import { RegisterForm } from "@/components/RegisterForm";
import { RevealRoot } from "@/components/RevealRoot";
import { TicketLink } from "@/components/TicketLink";
import { currentCohortStart } from "@/lib/cohort";
import { FAQ, FIT, MENTORS, NOT_FIT, PROGRAMME, TICKET_LIST, WEEK } from "@/lib/content";
import { courseJsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";

// EVT-04: the cohort date is computed on the server and refreshed hourly.
export const revalidate = 3600;

export const metadata: Metadata = {
  description: SITE.description,
  alternates: { canonical: "/" },
};

export default function Home() {
  const start = currentCohortStart();
  const startIso = new Date(start).toISOString();
  const jsonLd = JSON.stringify(courseJsonLd(start)).replace(/</g, "\\u003c");

  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <RevealRoot />

      <section className="hero wrap" id="hero" aria-labelledby="hero-title">
        <div>
          <h1 id="hero-title">
            Build and ship a real project in <mark>five days</mark>
          </h1>
          <p className="lede">
            A live online build week for working developers. <b>Plan on Monday, build through Thursday, demo on Friday.</b>{" "}
            Mentors review pull requests live in the open sessions, so what you ship holds up in an interview.
          </p>
          <div className="actions">
            <a className="btn" href="#tickets">
              Get your ticket
            </a>
            <a className="plain" href="#week">
              See the five-day plan
            </a>
          </div>
          <dl className="facts">
            <div>
              <dt>Format</dt>
              <dd>Online, live 10:00–13:00 UTC</dd>
            </div>
            <div>
              <dt>Length</dt>
              <dd>5 days, Monday to Friday</dd>
            </div>
            <div>
              <dt>Group</dt>
              <dd>Up to 40 developers</dd>
            </div>
            <div>
              <dt>Price</dt>
              <dd>From $249</dd>
            </div>
          </dl>
        </div>
        <Countdown startIso={startIso} />
      </section>

      <section className="week wrap" id="week" aria-labelledby="week-title">
        <h2 id="week-title">How the five days work</h2>
        <ol>
          {WEEK.map((d) => (
            <li key={d.day} className={"highlight" in d ? "fri" : undefined}>
              <b>{d.day}</b>
              <span>{d.title}</span>
              <p>{d.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <Marquee />

      <section className="section wrap" id="audience" aria-labelledby="audience-title">
        <h2 id="audience-title" data-reveal>
          Who it is for
        </h2>
        <div className="fit">
          <div data-reveal>
            <h3>A good fit if</h3>
            <ul className="fit__yes">
              {FIT.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div data-reveal>
            <h3>Probably not for you if</h3>
            <ul className="fit__no">
              {NOT_FIT.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section wrap" id="programme" aria-labelledby="programme-title">
        <div className="split">
          <div data-reveal>
            <h2 id="programme-title">The programme, day by day</h2>
            <p className="section-lede">Three hours live each morning, then you build. Every day ends with something you can point at.</p>
          </div>
          <ol className="timeline">
            {PROGRAMME.map((d) => (
              <li key={d.day} data-day={d.day} data-reveal className={"highlight" in d ? "is-demo" : undefined}>
                <div className="timeline__head">
                  <h3>
                    <span>{d.day}</span> {d.title}
                  </h3>
                  <p>{d.time}</p>
                </div>
                <ul>
                  {d.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <p className="timeline__leave">
                  <b>You leave with:</b> {d.leave}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section wrap" id="mentors" aria-labelledby="mentors-title">
        <h2 id="mentors-title" data-reveal>
          Your mentors
        </h2>
        <p className="section-lede" data-reveal>
          Four working engineers who give the same time to your code that they give to their own. Fictional for this demo.
        </p>
        <ul className="mentors">
          {MENTORS.map((m, i) => (
            <li key={m.name} data-reveal>
              <span className={`avatar avatar--${i % 3}`} aria-hidden="true">
                {m.initials}
              </span>
              <div>
                <h3>{m.name}</h3>
                <p className="mentors__role">{m.role}</p>
                <p>{m.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="section wrap" id="tickets" aria-labelledby="tickets-title">
        <h2 id="tickets-title" data-reveal>
          Tickets
        </h2>
        <p className="section-lede" data-reveal>
          One price, no upsell later. Full refund up to seven days before the start.
        </p>
        <ul className="ticket-list">
          {TICKET_LIST.map((t) => (
            <li key={t.name} data-reveal className={t.featured ? "is-featured" : undefined}>
              <div className="ticket-list__main">
                <h3>{t.name}</h3>
                {t.featured ? <p className="ticket-list__flag">Most chosen</p> : null}
                <p>{t.blurb}</p>
              </div>
              <ul className="ticket-list__inc">
                {t.includes.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <div className="ticket-list__buy">
                <p className="price">
                  <span className="sr-only">Price: </span>${t.price}
                </p>
                <TicketLink ticket={t.name} featured={t.featured} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="section wrap" id="faq" aria-labelledby="faq-title">
        <div className="split">
          <h2 id="faq-title" data-reveal>
            Questions people ask
          </h2>
          <div className="faq" data-reveal>
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section wrap" id="register" aria-labelledby="register-title">
        <div className="split">
          <div data-reveal>
            <h2 id="register-title">Save your seat</h2>
            <p className="section-lede">
              Pick a ticket and leave your email. We hold the seat and send the joining details two weeks before the start.
            </p>
            <ul className="next">
              <li>Takes under a minute. No card needed now.</li>
              <li>Questions first? Write to hello@example.com.</li>
            </ul>
          </div>
          <div data-reveal>
            <RegisterForm startIso={startIso} />
          </div>
        </div>
      </section>
    </main>
  );
}
