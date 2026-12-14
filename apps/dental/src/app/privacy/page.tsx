import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: `How the ${SITE.name} demo handles the data you send through its form: what is collected, where it goes, and why there are no cookies.`,
};

export default function Privacy() {
  return (
    <main>
      <h1>Privacy</h1>
      <p>
        This is a demo project. Messages sent through the form are delivered to the portfolio owner via Telegram. Please
        do not enter sensitive information. This site does not use cookies.
      </p>
    </main>
  );
}
