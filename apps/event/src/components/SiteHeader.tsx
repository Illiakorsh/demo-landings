import Link from "next/link";
import { NAV } from "@/lib/content";
import { SITE } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="site-header">
      <nav className="nav" aria-label="Main">
        <Link prefetch={false} className="brand" href="/">
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <rect width="28" height="28" rx="6" fill="#FFCC00" />
            <path d="M7 18.5h14l-2.5 3.5h-9L7 18.5Zm6-12.5v11h-5l5-11Zm2 3 5 8h-5V9Z" fill="#000" />
          </svg>
          {SITE.name}
        </Link>
        <ul>
          {NAV.map((n) => (
            <li key={n.href}>
              <Link prefetch={false} href={n.href}>{n.label}</Link>
            </li>
          ))}
        </ul>
        <Link prefetch={false} className="btn btn--sm" href="/#tickets">
          Get your ticket
        </Link>
      </nav>
    </header>
  );
}
