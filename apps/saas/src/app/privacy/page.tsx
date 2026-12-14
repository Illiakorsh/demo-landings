import type { Metadata } from "next";
import { SITE } from "@/lib/site";

const description = `How the ${SITE.name} demo handles the data you send through its form: what is collected, where it goes, and why there are no cookies.`;

export const metadata: Metadata = {
  title: "Privacy",
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { type: "website", siteName: SITE.name, title: `Privacy · ${SITE.name} — Demo`, description, url: "/privacy" },
  twitter: { card: "summary_large_image", title: `Privacy · ${SITE.name} — Demo`, description },
};

export default function Privacy() {
  return (
    <main id="main" className="prose">
      <div className="wrap">
        <h1>Privacy</h1>
        <p className="lead">
          This is a demo project. {SITE.name} is a fictional company, and the form on the home page is part of a portfolio piece.
        </p>
        <h2>What the form collects</h2>
        <p>
          Your email, name, team size, chosen plan and an optional message. Nothing else is asked for, and you should not enter
          sensitive information.
        </p>
        <h2>Where it goes</h2>
        <p>
          Messages are delivered to the portfolio owner through a private Telegram chat. They are not sold, shared with advertisers or
          used for marketing. A hidden field and a minimum fill time are used to filter automated spam, and requests are rate limited
          per network address.
        </p>
        <h2>Cookies and analytics</h2>
        <p>
          This site does not use cookies. When deployed on Vercel it may load Vercel Web Analytics, which counts page views without
          cookies and without following you across sites.
        </p>
        <h2>Contact</h2>
        <p>
          Questions about this demo: <a href="mailto:hello@example.com">hello@example.com</a>.
        </p>
      </div>
    </main>
  );
}
