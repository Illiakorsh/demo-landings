import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="prose wrap">
      <h1>
        Page not <mark>found</mark>
      </h1>
      <p className="section-lede">That page does not exist. The five-day plan, tickets and registration are all on the home page.</p>
      <p>
        <Link prefetch={false} className="btn" href="/">
          Back to the home page
        </Link>
      </p>
    </main>
  );
}
