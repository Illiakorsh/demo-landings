import type { Metadata } from "next";
import { SITE } from "@/lib/site";

const description = `How the ${SITE.name} demo handles the data you send through its form: what is collected, where it goes, and why there are no cookies.`;

export const metadata: Metadata = {
  title: "Privacy",
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { title: `Privacy · ${SITE.name} — Demo`, description, url: "/privacy", type: "website" },
};

export default function Privacy() {
  return (
    <main id="main" className="prose">
      <div className="wrap">
        <h1>Privacy</h1>
        <p>
          This is a demo project. {SITE.name} is fictional, and the booking form exists to show how such a form behaves. Messages sent through it are
          delivered to the portfolio owner via Telegram. Please do not enter sensitive information.
        </p>
        <h2>What is collected</h2>
        <p>Only what you type into the form: name, phone number, chosen service, optional date, time of day, email and comment, plus the page address and your browser language.</p>
        <h2>Where it goes</h2>
        <p>One Telegram message to the portfolio owner. Nothing is stored in a database, sold or shared.</p>
        <h2>Cookies and analytics</h2>
        <p>This site does not use cookies. When hosted on Vercel it counts page views only, without identifying you.</p>
      </div>
    </main>
  );
}
