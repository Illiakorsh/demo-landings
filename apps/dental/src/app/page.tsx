import type { Metadata } from "next";
import Image from "next/image";
import clinicRoom from "@/assets/clinic-room.jpg";
import waitingRoom from "@/assets/waiting-room.jpg";
import { BookLink } from "@/components/BookLink";
import { BookingForm } from "@/components/BookingForm";
import { CONTACT, FAQ, HOURS, PRICES, PRINCIPLES, SERVICES, TEAM, TESTIMONIALS, buildJsonLd, formatPrice } from "@/lib/content";
import { SITE, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { title: `${SITE.name} — Demo`, description: SITE.description, url: "/", type: "website" },
};

export default function Home() {
  const jsonLd = JSON.stringify(buildJsonLd(siteUrl().origin)).replace(/</g, "\\u003c");
  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      <section className="hero" id="top" aria-labelledby="hero-title">
        <div className="frame">
          <Image
            src={clinicRoom}
            alt="A bright treatment room with a pale grey dental chair, white cabinets and a warm wooden floor"
            fill
            priority
            quality={72}
            sizes="(max-width: 720px) 100vw, calc(100vw - 2.5rem)"
          />
        </div>
        <p className="photo-note">
          <strong>Room two</strong>
          {CONTACT.street}, {CONTACT.city}
        </p>
        <div className="panel">
          <h1 id="hero-title" className="hero-in" style={{ "--i": 0 } as React.CSSProperties}>
            Gentle dentistry,
            <br /> explained before
            <br /> it begins.
          </h1>
          <p className="lede hero-in" style={{ "--i": 1 } as React.CSSProperties}>
            We show you what we see, talk through the options and write down the price. Nothing happens in the chair until you say yes.
          </p>
          <div className="actions hero-in" style={{ "--i": 2 } as React.CSSProperties}>
            <a className="btn btn-primary" href="#book">
              Book a visit
            </a>
            <a className="btn btn-ghost" href="#prices">
              See prices
            </a>
          </div>
        </div>
      </section>

      <section className="section" id="services" aria-labelledby="services-title">
        <div className="wrap split">
          <div className="sticky" data-reveal>
            <h2 id="services-title">Everyday care, done unhurriedly</h2>
            <p className="intro">Six things we do well, and a seventh if you are unsure: tell us what is bothering you and we will find the right appointment.</p>
          </div>
          <ol className="services-list">
            {SERVICES.map((s, i) => (
              <li key={s.name} data-reveal style={{ "--d": i % 2 } as React.CSSProperties}>
                <span className="num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3>{s.name}</h3>
                  <p>{s.blurb}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section paper" id="approach" aria-labelledby="approach-title">
        <div className="wrap">
          <div className="split">
            <div className="approach-photo" data-reveal>
              <Image
                src={waitingRoom}
                alt="A quiet corner of the waiting room: a marble table, a wooden chair and a plant by a curtained window"
                sizes="(max-width: 1080px) 100vw, 40vw"
                quality={70}
                style={{ objectPosition: "50% 60%" }}
              />
            </div>
            <div>
              <h2 id="approach-title" data-reveal>
                A slower kind of appointment
              </h2>
              <ol className="principles">
                {PRINCIPLES.map((p, i) => (
                  <li key={p.title} data-reveal style={{ "--d": i } as React.CSSProperties}>
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className="team" data-reveal>
            <h3>The people in the room</h3>
            <ul className="team-list">
              {TEAM.map((m) => (
                <li key={m.name}>
                  <div className="monogram" data-monogram aria-hidden="true">
                    {m.initials}
                  </div>
                  <strong>{m.name}</strong>
                  <span>{m.role}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section sage on-sage" id="prices" aria-labelledby="prices-title">
        <div className="wrap split">
          <div className="sticky" data-reveal>
            <h2 id="prices-title">Prices, before you sit down</h2>
            <p className="intro">Starting points, not teasers. After your first look we write the exact figure on one page and you keep it.</p>
          </div>
          <div>
            <ul className="price-list">
              {PRICES.map((p, i) => (
                <li key={p.service} data-reveal style={{ "--d": i % 2 } as React.CSSProperties}>
                  <div>
                    <h3>{p.service}</h3>
                    <small>{p.note}</small>
                  </div>
                  <span className="price">{formatPrice(p.from)}</span>
                  <BookLink service={p.service} className="price-link" />
                </li>
              ))}
            </ul>
            <p className="fine" data-reveal>
              All prices in US dollars. Demo figures for a fictional studio.
            </p>
          </div>
        </div>
      </section>

      <section className="section" id="testimonials" aria-labelledby="testimonials-title">
        <div className="wrap">
          <h2 id="testimonials-title" data-reveal>
            Said after the appointment
          </h2>
          <div className="quotes">
            {TESTIMONIALS.filter((t) => t.lead).map((t) => (
              <figure className="quote-lead" key={t.who} data-reveal>
                <blockquote>{t.quote}</blockquote>
                <figcaption>
                  <strong>{t.who}</strong>, {t.detail}
                </figcaption>
              </figure>
            ))}
            <div className="quote-side">
              {TESTIMONIALS.filter((t) => !t.lead).map((t, i) => (
                <figure key={t.who} data-reveal style={{ "--d": i + 1 } as React.CSSProperties}>
                  <blockquote>{t.quote}</blockquote>
                  <figcaption>
                    <strong>{t.who}</strong>, {t.detail}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section paper" id="faq" aria-labelledby="faq-title">
        <div className="wrap split">
          <div className="sticky" data-reveal>
            <h2 id="faq-title">Questions we hear a lot</h2>
            <p className="intro">
              Something missing? Call <a href={CONTACT.phoneHref}>{CONTACT.phone}</a> or ask in the form below.
            </p>
          </div>
          <div className="faq-list">
            {FAQ.map((f, i) => (
              <details key={f.q} data-reveal style={{ "--d": i % 2 } as React.CSSProperties}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section mist" id="book" aria-labelledby="book-title">
        <div className="wrap book-grid">
          <div className="book-aside sticky" data-reveal>
            <h2 id="book-title">Book a visit</h2>
            <p className="intro">Tell us what you need and when suits you. We will ring to confirm within one working day.</p>
            <p className="call">
              Prefer to talk? <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
            </p>
          </div>
          <div data-reveal>
            <BookingForm />
          </div>
        </div>
      </section>

      <section className="section" id="contact" aria-labelledby="contact-title">
        <div className="wrap">
          <h2 id="contact-title" data-reveal>
            Find us
          </h2>
          <div className="contact-grid">
            <div data-reveal>
              <address className="address">
                {CONTACT.street}
                <br />
                {CONTACT.city}
              </address>
              <p className="contact-lines">
                <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              </p>
              <p className="contact-note">Two minutes from the harbour steps. Step-free entrance, and a quiet room if you need one.</p>
            </div>
            <table className="hours" data-reveal style={{ "--d": 1 } as React.CSSProperties}>
              <caption className="sr-only">Opening hours</caption>
              <tbody>
                {HOURS.map((h) => (
                  <tr key={h.day}>
                    <th scope="row">{h.day}</th>
                    <td>{h.open ? `${h.open} – ${h.close}` : "Closed"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
