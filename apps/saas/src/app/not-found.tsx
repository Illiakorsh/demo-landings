import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="prose">
      <div className="wrap">
        <p className="num amber nf-code">404</p>
        <h1>This page is not on the timeline.</h1>
        <p className="lead">The link may be old, or the page never existed. The home page has everything this demo contains.</p>
        <p>
          <Link className="btn btn-primary" href="/">
            Back to Tracelane
          </Link>
        </p>
      </div>
    </main>
  );
}
