import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

const description = `How the ${SITE.name} demo handles the data you send through its form: what is collected, where it goes, and why there are no cookies.`;

export const metadata: Metadata = {
  title: "Privacy",
  description,
  alternates: { canonical: "/privacy" },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: `Privacy · ${SITE.name} — Demo`,
    description,
    url: "/privacy",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: `Privacy · ${SITE.name} — Demo`, description },
};

export default function Privacy() {
  return (
    <main id="main" className="prose wrap">
      <h1>Privacy</h1>
      <p className="section-lede">
        {SITE.name} is a demo project and a fictional company. This page says what happens to the little data the demo handles.
      </p>
      <h2>What the form collects</h2>
      <p>
        The registration form asks for your name, your email address, the ticket you pick and an optional promo code. No card details
        are ever requested. Along with it the site adds the time of the request, the page address and your browser language, and works
        out your country from your IP address.
      </p>
      <h2>Where it goes</h2>
      <p>
        Each submission becomes one Telegram message to the portfolio owner, so they can see that the demo works. It contains the form fields you filled in, the time of the submission (UTC), the page address you sent it from, your browser language and the country derived from your IP address.
        Please do not enter sensitive information.
      </p>
      <h2>Rate limiting</h2>
      <p>
        To limit spam, your IP address is held for 10 minutes in Upstash Redis, only to count requests per network address when the site runs in production. It is not stored in any other database, and your messages are not sold, shared or used for marketing.
      </p>
      <h2>Cookies and analytics</h2>
      <p>This site does not use cookies. When it runs on its public host it may count page views with privacy-friendly analytics that set no cookies.</p>
      <h2>Contact</h2>
      <p>Questions about this demo: crew@example.com.</p>
      <p>
        <Link prefetch={false} href="/">Back to the home page</Link>
      </p>
    </main>
  );
}
