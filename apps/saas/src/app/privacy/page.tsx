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
          Your email, name, team size, chosen plan and an optional message. Along with it the site adds the time of the request, the
          page address and your browser language, and works out your country from your IP address. You should not enter sensitive
          information.
        </p>
        <h2>Where it goes</h2>
        <p>
          Each submission is delivered to the portfolio owner as one message in a private Telegram chat. It contains the form fields you filled in, the time of the submission (UTC), the page address you sent it from, your browser language and the country derived from your IP address.
          It is not sold, shared with advertisers or used for marketing. A hidden field and a minimum fill time are used to filter
          automated spam.
        </p>
        <h2>Rate limiting</h2>
        <p>
          To limit spam, your IP address is held for 10 minutes in Upstash Redis, only to count requests per network address when the site runs in production. It is not stored in any other database, and your messages are not sold, shared or used for marketing.
        </p>
        <h2>Cookies and analytics</h2>
        <p>
          This site does not use cookies. When deployed on Vercel it may load Vercel Web Analytics, which counts page views without
          cookies and without following you across sites.
        </p>
        <h2>Contact</h2>
        <p>
          Questions about this demo: <a href="mailto:team@example.com">team@example.com</a>.
        </p>
      </div>
    </main>
  );
}
