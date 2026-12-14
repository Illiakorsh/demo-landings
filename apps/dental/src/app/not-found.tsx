import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main id="main" className="prose">
      <div className="wrap">
        <h1>This page is not in the building</h1>
        <p>The address may have changed, or it never existed. Our front door is easier to find.</p>
        <Link className="btn btn-primary" href="/">
          Back to the studio
        </Link>
      </div>
    </main>
  );
}
